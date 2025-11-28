"use client";

import { useEffect, useState, use } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import api from '@/services/api';
import Sidebar from '@/components/Sidebar';
import Column from '@/components/Column';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import io from 'socket.io-client';
import { Plus, X, Loader2, Users, Filter, Bell, Settings, Search, MoreHorizontal, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Task {
    id: number;
    title: string;
    description: string;
    status: string;
    priority: string;
    position: number;
    assignee?: {
        username: string;
    };
}

interface Project {
    id: number;
    title: string;
    description: string;
}

export default function ProjectBoard({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [project, setProject] = useState<Project | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [socket, setSocket] = useState<any>(null);
    const [showTaskModal, setShowTaskModal] = useState(false);

    // Task Form State
    const [taskTitle, setTaskTitle] = useState('');
    const [taskDesc, setTaskDesc] = useState('');
    const [taskPriority, setTaskPriority] = useState('medium');

    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        } else if (user) {
            fetchProjectData();

            // Socket connection
            const newSocket = io('http://localhost:5000');
            setSocket(newSocket);

            newSocket.emit('join_project', id);

            newSocket.on('task_created', (newTask: Task) => {
                setTasks(prev => [...prev, newTask]);
            });

            newSocket.on('task_updated', (updatedTask: Task) => {
                setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
            });

            newSocket.on('task_deleted', (taskId: number) => {
                setTasks(prev => prev.filter(t => t.id !== taskId));
            });

            return () => {
                newSocket.disconnect();
            };
        }
    }, [user, loading, router, id]);

    const fetchProjectData = async () => {
        try {
            const projectRes = await api.get(`/projects/${id}`);
            setProject(projectRes.data);
            const tasksRes = await api.get(`/tasks/project/${id}`);
            setTasks(tasksRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const onDragEnd = async (result: DropResult) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        const taskToMove = tasks.find(t => t.id.toString() === draggableId);
        if (!taskToMove) return;

        // Optimistic update
        const updatedTask = { ...taskToMove, status: destination.droppableId };
        setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));

        try {
            await api.put(`/tasks/${draggableId}`, {
                status: destination.droppableId,
                position: destination.index
            });
        } catch (error) {
            console.error('Error moving task:', error);
            fetchProjectData(); // Revert on error
        }
    };

    const createTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/tasks', {
                title: taskTitle,
                description: taskDesc,
                priority: taskPriority,
                project_id: id,
                status: 'todo'
            });
            setShowTaskModal(false);
            setTaskTitle('');
            setTaskDesc('');
            setTaskPriority('medium');
        } catch (error) {
            console.error('Error creating task:', error);
        }
    };

    if (loading || !project) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900">
            <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
        </div>
    );

    const columns = {
        todo: tasks.filter(t => t.status === 'todo'),
        in_progress: tasks.filter(t => t.status === 'in_progress'),
        done: tasks.filter(t => t.status === 'done')
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans">
            <Sidebar />

            <main className="md:pl-[280px] flex-1 flex flex-col h-screen overflow-hidden">
                {/* Project Header */}
                <div className="bg-slate-900 border-b border-slate-800 px-8 py-6 shadow-sm z-10 shrink-0">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-2xl font-bold text-white tracking-tight">{project.title}</h1>
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium uppercase tracking-wide">
                                    Active
                                </span>
                            </div>
                            <p className="text-sm text-slate-400">{project.description}</p>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="flex items-center -space-x-2">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="w-9 h-9 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-xs font-medium text-slate-300 shadow-sm">
                                        U{i}
                                    </div>
                                ))}
                                <button className="w-9 h-9 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="h-8 w-px bg-slate-800"></div>

                            <button className="flex items-center space-x-2 text-slate-400 hover:text-violet-400 transition-colors px-3 py-2 rounded-lg hover:bg-slate-800">
                                <Filter className="w-4 h-4" />
                                <span className="text-sm font-medium">Filter</span>
                            </button>

                            <button className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-lg shadow-violet-500/20 transition-all flex items-center hover:shadow-violet-500/40">
                                <Users className="w-4 h-4 mr-2" />
                                Share
                            </button>
                        </div>
                    </div>
                </div>

                {/* Board Area */}
                <div className="flex-1 overflow-x-auto overflow-y-hidden bg-slate-900 relative">
                    {/* Subtle Grid Background */}
                    <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

                    <div className="relative h-full p-8 flex space-x-8 min-w-max mx-auto">
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Column
                                id="todo"
                                title="To Do"
                                tasks={columns.todo}
                                onAddTask={() => setShowTaskModal(true)}
                            />
                            <Column
                                id="in_progress"
                                title="In Progress"
                                tasks={columns.in_progress}
                            />
                            <Column
                                id="done"
                                title="Done"
                                tasks={columns.done}
                            />
                        </DragDropContext>
                    </div>
                </div>
            </main>

            {/* Create Task Modal */}
            <AnimatePresence>
                {showTaskModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-700"
                        >
                            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-white">Add New Task</h2>
                                <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-white transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={createTask} className="p-6 space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Title</label>
                                    <input
                                        type="text"
                                        value={taskTitle}
                                        onChange={(e) => setTaskTitle(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all placeholder-slate-500"
                                        placeholder="Task title"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Description</label>
                                    <textarea
                                        value={taskDesc}
                                        onChange={(e) => setTaskDesc(e.target.value)}
                                        rows={3}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all resize-none placeholder-slate-500"
                                        placeholder="Task details..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Priority</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['low', 'medium', 'high'].map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => setTaskPriority(p)}
                                                className={`py-2.5 rounded-xl text-sm font-medium capitalize transition-all border ${taskPriority === p
                                                        ? 'bg-violet-500/20 border-violet-500 text-violet-300'
                                                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white'
                                                    }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowTaskModal(false)}
                                        className="px-5 py-2.5 rounded-xl text-slate-300 hover:bg-slate-700 font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2.5 rounded-xl bg-violet-600 text-white hover:bg-violet-700 font-medium shadow-lg shadow-violet-500/30 transition-all"
                                    >
                                        Create Task
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
