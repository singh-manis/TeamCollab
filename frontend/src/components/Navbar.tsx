"use client";

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { LogOut, User, Layout, Bell, Settings } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/dashboard" className="flex items-center space-x-3 group">
                            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all duration-300">
                                <Layout className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                                TeamCollab
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-2 md:space-x-6">
                        <div className="hidden md:flex items-center space-x-4">
                            <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                                <Bell className="w-5 h-5" />
                            </button>
                            <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                                <Settings className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden md:block"></div>

                        <div className="flex items-center space-x-3 pl-2">
                            <div className="flex items-center space-x-3 px-3 py-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-800">
                                    <span className="text-xs font-bold text-white">{user?.username?.charAt(0).toUpperCase()}</span>
                                </div>
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 hidden sm:block">{user?.username}</span>
                            </div>

                            <button
                                onClick={logout}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
