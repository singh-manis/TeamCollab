"use client";

import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Mail, Shield, MessageSquare } from 'lucide-react';
import api from '@/services/api';
import { io } from 'socket.io-client';
import ChatModal from '@/components/ChatModal';

export default function TeamPage() {
    const { user, loading, setUnreadCount } = useAuth();
    const router = useRouter();
    const [teamMembers, setTeamMembers] = useState<any[]>([]);
    const [onlineUserIds, setOnlineUserIds] = useState<number[]>([]);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    useEffect(() => {
        // Reset unread count when visiting team page
        setUnreadCount(0);

        if (!loading && !user) {
            router.push('/');
        } else if (user) {
            fetchUsers();

            // Connect to socket for online status
            const socket = io('http://localhost:5000');
            socket.emit('user_connected', user.id);

            socket.on('online_users', (userIds: number[]) => {
                setOnlineUserIds(userIds);
            });

            return () => {
                socket.disconnect();
            };
        }
    }, [user, loading, router]);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/auth/users');
            setTeamMembers(res.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const handleMessageClick = (member: any) => {
        setSelectedUser(member);
        setIsChatOpen(true);
    };

    if (loading || !user) return null;

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans">
            <Sidebar />
            <main className="md:pl-[280px] min-h-screen transition-all duration-300">
                <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-3xl font-bold text-white">Team Members</h1>
                        {/* <button className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl transition-colors font-medium">
                            Invite Member
                        </button> */}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teamMembers.map((member, index) => {
                            const isOnline = onlineUserIds.includes(member.id);
                            const isMe = member.id === user.id;
                            return (
                                <motion.div
                                    key={member.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass-card p-6 rounded-2xl group"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-lg font-bold shadow-lg">
                                            {member.username.substring(0, 2).toUpperCase()}
                                        </div>
                                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${isOnline ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'
                                            }`}>
                                            {isOnline ? 'Online' : 'Offline'}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-bold text-white mb-1">{member.username}</h3>

                                    <div className="space-y-2 mt-4">
                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                            <Mail className="w-4 h-4" />
                                            <span>{member.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                            <Shield className="w-4 h-4" />
                                            <span>{isMe ? 'You' : 'Member'}</span>
                                        </div>
                                    </div>

                                    {!isMe && (
                                        <div className="mt-6 pt-4 border-t border-slate-700/50 flex justify-end">
                                            <button
                                                onClick={() => handleMessageClick(member)}
                                                className="text-sm text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1"
                                            >
                                                <MessageSquare className="w-4 h-4" /> Message
                                            </button>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </main>

            <ChatModal
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                currentUser={user}
                recipient={selectedUser}
            />
        </div>
    );
}
