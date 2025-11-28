"use client";

import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, CheckCircle2, Folder, Plus } from 'lucide-react';
import api from '@/services/api';

export default function ActivityPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [activities, setActivities] = useState<any[]>([]);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        } else if (user) {
            fetchActivity();
        }
    }, [user, loading, router]);

    const fetchActivity = async () => {
        try {
            // Reusing the stats endpoint for now as it returns recent activity
            // Ideally should have a dedicated /activity endpoint with pagination
            const res = await api.get('/projects/stats');
            setActivities(res.data.recentActivity || []);
        } catch (error) {
            console.error('Error fetching activity:', error);
        }
    };

    if (loading || !user) return null;

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans">
            <Sidebar />
            <main className="md:pl-[280px] min-h-screen transition-all duration-300">
                <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-white mb-8">Activity Log</h1>

                    <div className="glass-card rounded-2xl overflow-hidden">
                        {activities.length > 0 ? (
                            <div className="divide-y divide-slate-700/50">
                                {activities.map((activity: any, index) => (
                                    <motion.div
                                        key={activity.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="p-6 flex items-start gap-4 hover:bg-slate-800/30 transition-colors"
                                    >
                                        <div className={`p-2 rounded-lg ${activity.type === 'create_task' ? 'bg-green-500/10 text-green-400' :
                                                activity.type === 'move_task' ? 'bg-blue-500/10 text-blue-400' :
                                                    'bg-violet-500/10 text-violet-400'
                                            }`}>
                                            {activity.type === 'create_task' ? <Plus className="w-5 h-5" /> :
                                                activity.type === 'move_task' ? <Activity className="w-5 h-5" /> :
                                                    <CheckCircle2 className="w-5 h-5" />}
                                        </div>
                                        <div>
                                            <p className="text-slate-200 font-medium">{activity.description}</p>
                                            <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                                                <Folder className="w-3 h-3" />
                                                <span>{activity.project?.title || 'Unknown Project'}</span>
                                                <span>•</span>
                                                <span>{new Date(activity.createdAt).toLocaleDateString()} at {new Date(activity.createdAt).toLocaleTimeString()}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-12 text-center text-slate-500">
                                <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>No recent activity found.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
