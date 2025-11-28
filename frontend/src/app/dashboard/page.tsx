"use client";

import { useEffect, useState } from 'react';
import api from '@/services/api';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Folder,
    ArrowRight,
    X,
    Search,
    Filter,
    Bell,
    Settings,
    MoreVertical,
    Activity,
    CheckCircle2,
    Clock,
    TrendingUp
} from 'lucide-react';

interface Project {
    id: number;
    title: string;
    description: string;
    owner: {
        username: string;
    };
    members?: any[];
}

export default function Dashboard() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [stats, setStats] = useState({
        totalProjects: 0,
        activeTasks: 0,
        pendingTasks: 0,
        recentActivity: []
    });
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        } else if (user) {
            fetchData();
        }
    }, [user, loading, router]);

    const fetchData = async () => {
        try {
            const [projectsRes, statsRes] = await Promise.all([
                api.get('/projects'),
                api.get('/projects/stats')
            ]);
            // Merge owned and shared projects
            const allProjects = [...projectsRes.data.owned, ...projectsRes.data.shared];
            setProjects(allProjects);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    };

    const handleRequest = async (projectId: number, userId: number, status: 'active' | 'rejected') => {
        try {
            await api.post('/projects/request', { projectId, userId, status });
            fetchData(); // Refresh to remove the request from list
        } catch (error) {
            console.error('Error handling request:', error);
        }
    };

    const createProject = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/projects', { title, description });
            setTitle('');
            setDescription('');
            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error('Error creating project:', error);
        }
    };

    const deleteProject = async (id: number) => {
        try {
            await api.delete(`/projects/${id}`);
            fetchData();
        } catch (error) {
            console.error('Error deleting project:', error);
        }
    };

    const filteredProjects = projects.filter(project =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading || !user) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500"></div>
        </div>
    );

    // Stats Data
    const statCards = [
        { label: 'Total Projects', value: stats.totalProjects, icon: Folder, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Active Tasks', value: stats.activeTasks, icon: CheckCircle2, color: 'text-violet-500', bg: 'bg-violet-500/10' },
        { label: 'Pending', value: stats.pendingTasks, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        { label: 'Team Activity', value: <Link href="/activity" className="hover:underline">View</Link>, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/10' },
    ];

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-violet-500/30">
            <Sidebar />

            <main className="md:pl-[280px] min-h-screen transition-all duration-300">
                <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">

                    {/* Top Bar */}
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
                            <p className="text-slate-400 mt-1">Welcome back, <span className="text-violet-400 font-medium">{user.username}</span></p>
                        </div>
                        <div className="flex items-center gap-4">
                            <button className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900"></span>
                            </button>
                            <Link href="/settings">
                                <button className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all">
                                    <Settings className="w-5 h-5" />
                                </button>
                            </Link>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                        {statCards.map((stat, index) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="glass-card p-6 rounded-2xl"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`p-3 rounded-xl ${stat.bg}`}>
                                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                    </div>
                                    {/* <span className={`text-xs font-medium px-2 py-1 rounded-lg ${stat.bg} ${stat.color}`}>
                    +2.5%
                  </span> */}
                                </div>
                                <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                                <p className="text-sm text-slate-400">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Pending Requests Section */}
                    {projects.some(p => p.members?.some((m: any) => m.ProjectMember?.status === 'pending')) && (
                        <div className="mb-10">
                            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <Bell className="w-5 h-5 text-violet-400" />
                                Pending Join Requests
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {projects.flatMap(project =>
                                    (project.members || [])
                                        .filter((m: any) => m.ProjectMember?.status === 'pending')
                                        .map((member: any) => (
                                            <motion.div
                                                key={`${project.id}-${member.id}`}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="glass-card p-4 rounded-xl flex items-center justify-between border-l-4 border-violet-500"
                                            >
                                                <div>
                                                    <p className="font-bold text-white">{member.username}</p>
                                                    <p className="text-xs text-slate-400">wants to join <span className="text-violet-300">{project.title}</span></p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleRequest(project.id, member.id, 'active')}
                                                        className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors"
                                                        title="Accept"
                                                    >
                                                        <CheckCircle2 className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleRequest(project.id, member.id, 'rejected')}
                                                        className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                                                        title="Reject"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* Projects Section Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        <div className="flex items-center gap-4 flex-1">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search projects..."
                                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-white placeholder-slate-500 focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 outline-none transition-all"
                                />
                            </div>
                            <button className="p-3 rounded-xl border border-slate-700/50 bg-slate-800/50 text-slate-400 hover:text-white hover:border-slate-600 transition-all">
                                <Filter className="w-5 h-5" />
                            </button>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowModal(true)}
                            className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-violet-500/20 flex items-center font-medium transition-all hover:shadow-violet-500/40"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            New Project
                        </motion.button>
                    </div>

                    {/* Projects Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {filteredProjects.map((project, index) => (
                                <motion.div
                                    key={project.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 + (index * 0.1) }}
                                >
                                    <Link href={`/project/${project.id}`}>
                                        <div className="glass-card group rounded-2xl overflow-hidden h-full flex flex-col relative transition-all duration-300">
                                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-purple-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

                                            <div className="p-6 flex-1">
                                                <div className="flex items-start justify-between mb-6">
                                                    <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-violet-500/20 transition-colors border border-slate-700 group-hover:border-violet-500/30">
                                                        <Folder className="w-6 h-6 text-slate-400 group-hover:text-violet-400 transition-colors" />
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            if (confirm('Are you sure you want to delete this project?')) {
                                                                deleteProject(project.id);
                                                            }
                                                        }}
                                                        className="text-slate-500 hover:text-red-400 transition-colors p-2 hover:bg-slate-800 rounded-lg"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                </div>

                                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">
                                                    {project.title}
                                                </h3>

                                                <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mb-6">
                                                    {project.description || "No description provided."}
                                                </p>

                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex -space-x-2">
                                                            {[1, 2, 3].map(i => (
                                                                <div key={i} className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-800 flex items-center justify-center text-[10px] text-slate-300">
                                                                    U{i}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 border border-slate-700">
                                                        {project.owner.username}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700/50 flex justify-between items-center group-hover:bg-slate-800/80 transition-colors">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
                                                    <span className="text-xs font-medium text-slate-400">Active</span>
                                                </div>
                                                <span className="text-xs font-medium text-violet-400 flex items-center group-hover:translate-x-1 transition-transform">
                                                    View Board <ArrowRight className="w-3 h-3 ml-1" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {/* Add Project Card (Empty State) */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowModal(true)}
                            className="border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center p-8 text-slate-500 hover:text-violet-400 hover:border-violet-500/50 hover:bg-violet-500/5 transition-all min-h-[280px] group"
                        >
                            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-slate-700 group-hover:border-violet-500/30">
                                <Plus className="w-8 h-8" />
                            </div>
                            <span className="font-semibold text-lg">Create New Project</span>
                        </motion.button>
                    </div>

                    {/* Modal */}
                    <AnimatePresence>
                        {showModal && (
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
                                    className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-700"
                                >
                                    <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                                        <h2 className="text-2xl font-bold text-white">Create Project</h2>
                                        <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                                            <X className="w-6 h-6" />
                                        </button>
                                    </div>
                                    <form onSubmit={createProject} className="p-6 space-y-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-300 mb-2">Project Title</label>
                                            <input
                                                type="text"
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-slate-600 bg-slate-900 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all placeholder-slate-500"
                                                placeholder="e.g. Website Redesign"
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
                                                placeholder="What's this project about?"
                                            />
                                        </div>
                                        <div className="flex justify-end space-x-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowModal(false)}
                                                className="px-6 py-2.5 rounded-xl text-slate-300 hover:bg-slate-700 font-medium transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-6 py-2.5 rounded-xl bg-violet-600 text-white hover:bg-violet-700 font-medium shadow-lg shadow-violet-500/30 transition-all"
                                            >
                                                Create Project
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
