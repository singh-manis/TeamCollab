"use client";

import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Folder, User, Plus, Check, Clock } from 'lucide-react';
import api from '@/services/api';

export default function ExplorePage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [projects, setProjects] = useState<any[]>([]);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        } else if (user) {
            fetchProjects();
        }
    }, [user, loading, router]);

    const fetchProjects = async () => {
        try {
            const res = await api.get('/projects/explore');
            setProjects(res.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        }
    };

    const handleJoin = async (projectId: number) => {
        try {
            await api.post('/projects/join', { projectId });
            fetchProjects(); // Refresh to show pending status
            alert('Join request sent!');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error sending request');
        }
    };

    if (loading || !user) return null;

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans">
            <Sidebar />
            <main className="md:pl-[280px] min-h-screen transition-all duration-300">
                <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-white mb-8">Explore Projects</h1>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project, index) => {
                            // Check membership status
                            const membership = project.members.find((m: any) => m.id === user.id);
                            const status = membership?.ProjectMember?.status; // Access through join table

                            return (
                                <motion.div
                                    key={project.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass-card p-6 rounded-2xl group hover:border-violet-500/50 transition-colors"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                                            <Folder className="w-6 h-6" />
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-800/50 px-3 py-1 rounded-full">
                                            <User className="w-3 h-3" />
                                            <span>{project.owner.username}</span>
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-bold text-white mb-2">{project.title}</h3>
                                    <p className="text-slate-400 text-sm mb-6 line-clamp-2">{project.description || 'No description provided.'}</p>

                                    <div className="pt-4 border-t border-slate-700/50 flex justify-between items-center">
                                        <span className="text-xs text-slate-500">
                                            {new Date(project.createdAt).toLocaleDateString()}
                                        </span>

                                        {status === 'active' ? (
                                            <span className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                                                <Check className="w-4 h-4" /> Member
                                            </span>
                                        ) : status === 'pending' ? (
                                            <span className="text-orange-400 text-sm font-medium flex items-center gap-1">
                                                <Clock className="w-4 h-4" /> Pending
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleJoin(project.id)}
                                                className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
                                            >
                                                <Plus className="w-4 h-4" /> Join Project
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
}
