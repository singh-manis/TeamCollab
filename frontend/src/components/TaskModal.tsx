import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MessageSquare, Paperclip, Send, Download, Trash2, FileText } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import io from 'socket.io-client';

interface Task {
    id: number;
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate?: string;
    project_id: number;
}

interface Comment {
    id: number;
    content: string;
    user: {
        id: number;
        username: string;
    };
    createdAt: string;
}

interface Attachment {
    id: number;
    filename: string;
    original_name: string;
    path: string;
    user: {
        id: number;
        username: string;
    };
    createdAt: string;
}

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    task?: Task | null; // If null, we are creating a new task
    projectId: number;
    onTaskCreated?: () => void;
    onTaskUpdated?: () => void;
}

export default function TaskModal({ isOpen, onClose, task, projectId, onTaskCreated, onTaskUpdated }: TaskModalProps) {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');
    const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'files'>('details');

    // Productivity Data
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [socket, setSocket] = useState<any>(null);

    useEffect(() => {
        if (isOpen) {
            if (task) {
                // Editing existing task
                setTitle(task.title);
                setDescription(task.description);
                setPriority(task.priority);
                setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
                fetchComments();
                fetchAttachments();

                // Socket for real-time updates
                const newSocket = io('http://localhost:5000');
                setSocket(newSocket);
                newSocket.emit('join_task', task.id); // We need to implement join_task in backend or just use project room

                newSocket.on('comment_created', (comment: Comment) => {
                    if (comment.user.id !== user?.id) { // Avoid double add if we optimistically update
                        setComments(prev => [...prev, comment]);
                    }
                });

                newSocket.on('attachment_created', (attachment: Attachment) => {
                    if (attachment.user.id !== user?.id) {
                        setAttachments(prev => [...prev, attachment]);
                    }
                });

                return () => {
                    newSocket.disconnect();
                };

            } else {
                // Creating new task
                setTitle('');
                setDescription('');
                setPriority('medium');
                setDueDate('');
                setComments([]);
                setAttachments([]);
            }
        }
    }, [isOpen, task]);

    const fetchComments = async () => {
        if (!task) return;
        try {
            const res = await api.get(`/comments/task/${task.id}`);
            setComments(res.data);
        } catch (error) {
            console.error('Error fetching comments:', error);
        }
    };

    const fetchAttachments = async () => {
        if (!task) return;
        try {
            const res = await api.get(`/attachments/task/${task.id}`);
            setAttachments(res.data);
        } catch (error) {
            console.error('Error fetching attachments:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (task) {
                // Update
                await api.put(`/tasks/${task.id}`, {
                    title,
                    description,
                    priority,
                    dueDate,
                    status: task.status
                });
                if (onTaskUpdated) onTaskUpdated();
            } else {
                // Create
                await api.post('/tasks', {
                    title,
                    description,
                    priority,
                    dueDate,
                    project_id: projectId,
                    status: 'todo'
                });
                if (onTaskCreated) onTaskCreated();
            }
            onClose();
        } catch (error) {
            console.error('Error saving task:', error);
        }
    };

    const handleSendComment = async () => {
        if (!newComment.trim() || !task) return;
        try {
            const res = await api.post('/comments', {
                content: newComment,
                task_id: task.id
            });
            setComments([...comments, res.data]);
            setNewComment('');
        } catch (error) {
            console.error('Error sending comment:', error);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || !e.target.files[0] || !task) return;

        const formData = new FormData();
        formData.append('file', e.target.files[0]);
        formData.append('task_id', task.id.toString());

        try {
            const res = await api.post('/attachments', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAttachments([...attachments, res.data]);
        } catch (error) {
            console.error('Error uploading file:', error);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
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
                    className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-700 flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-slate-700 flex justify-between items-center shrink-0">
                        <h2 className="text-xl font-bold text-white">{task ? 'Edit Task' : 'Add New Task'}</h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Tabs (Only for existing tasks) */}
                    {task && (
                        <div className="flex border-b border-slate-700 px-6 shrink-0">
                            {[
                                { id: 'details', label: 'Details', icon: FileText },
                                { id: 'comments', label: 'Comments', icon: MessageSquare },
                                { id: 'files', label: 'Files', icon: Paperclip },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                            ? 'border-violet-500 text-violet-400'
                                            : 'border-transparent text-slate-400 hover:text-white'
                                        }`}
                                >
                                    <tab.icon className="w-4 h-4" />
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Content */}
                    <div className="p-6 overflow-y-auto flex-1">
                        {activeTab === 'details' && (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Title</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all placeholder-slate-500"
                                        placeholder="Task title"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Description</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows={4}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all resize-none placeholder-slate-500"
                                        placeholder="Task details..."
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Priority</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['low', 'medium', 'high'].map((p) => (
                                                <button
                                                    key={p}
                                                    type="button"
                                                    onClick={() => setPriority(p)}
                                                    className={`py-2.5 rounded-xl text-sm font-medium capitalize transition-all border ${priority === p
                                                        ? 'bg-violet-500/20 border-violet-500 text-violet-300'
                                                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white'
                                                        }`}
                                                >
                                                    {p}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Due Date</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                                            <input
                                                type="date"
                                                value={dueDate}
                                                onChange={(e) => setDueDate(e.target.value)}
                                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all [color-scheme:dark]"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="px-5 py-2.5 rounded-xl text-slate-300 hover:bg-slate-700 font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2.5 rounded-xl bg-violet-600 text-white hover:bg-violet-700 font-medium shadow-lg shadow-violet-500/30 transition-all"
                                    >
                                        {task ? 'Save Changes' : 'Create Task'}
                                    </button>
                                </div>
                            </form>
                        )}

                        {activeTab === 'comments' && (
                            <div className="flex flex-col h-full">
                                <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                                    {comments.length === 0 ? (
                                        <div className="text-center text-slate-500 py-8">No comments yet. Start the discussion!</div>
                                    ) : (
                                        comments.map((comment) => (
                                            <div key={comment.id} className="flex gap-3">
                                                <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                                    {comment.user.username.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="bg-slate-700/50 rounded-2xl rounded-tl-none p-3 flex-1">
                                                    <div className="flex justify-between items-baseline mb-1">
                                                        <span className="text-sm font-semibold text-white">{comment.user.username}</span>
                                                        <span className="text-xs text-slate-400">{new Date(comment.createdAt).toLocaleString()}</span>
                                                    </div>
                                                    <p className="text-slate-300 text-sm">{comment.content}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                                        placeholder="Write a comment..."
                                        className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all placeholder-slate-500"
                                    />
                                    <button
                                        onClick={handleSendComment}
                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 rounded-lg transition-colors"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'files' && (
                            <div className="space-y-6">
                                <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-violet-500/50 hover:bg-violet-500/5 transition-all cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        onChange={handleFileUpload}
                                    />
                                    <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-3">
                                        <Paperclip className="w-6 h-6 text-violet-400" />
                                    </div>
                                    <p className="text-sm font-medium">Click to upload or drag and drop</p>
                                    <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or PDF (max. 10MB)</p>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-sm font-semibold text-slate-300">Attached Files</h3>
                                    {attachments.length === 0 ? (
                                        <p className="text-sm text-slate-500 italic">No files attached yet.</p>
                                    ) : (
                                        attachments.map((file) => (
                                            <div key={file.id} className="flex items-center justify-between p-3 bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors">
                                                <div className="flex items-center gap-3 overflow-hidden">
                                                    <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 shrink-0">
                                                        <FileText className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium text-white truncate">{file.original_name}</p>
                                                        <p className="text-xs text-slate-400">Uploaded by {file.user.username}</p>
                                                    </div>
                                                </div>
                                                <a
                                                    href={`http://localhost:5000/${file.path}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 text-slate-400 hover:text-violet-400 hover:bg-slate-700 rounded-lg transition-colors"
                                                    download
                                                >
                                                    <Download className="w-5 h-5" />
                                                </a>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
