"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
    TrendingUp,
    FileText,
    Activity,
    Users,
    LogOut,
    ChevronLeft,
    Menu,
    Settings,
    Bell,
    Folder
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const pathname = usePathname();
    const { user, logout, unreadCount } = useAuth();

    const navItems = [
        { icon: TrendingUp, label: 'Dashboard', href: '/dashboard' },
        { icon: FileText, label: 'Projects', href: '/dashboard' },
        { icon: Folder, label: 'Explore', href: '/explore' },
        { icon: Activity, label: 'Activity', href: '/activity' },
        { icon: Users, label: 'Team', href: '/team' }
    ];

    return (
        <>
            {/* Mobile Menu Button - Visible only on small screens */}
            <div className="md:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-2 bg-slate-800 text-white rounded-lg shadow-lg"
                >
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            <motion.div
                initial={false}
                animate={{ width: collapsed ? 80 : 280 }}
                className={`fixed left-0 top-0 h-full bg-gradient-to-b from-slate-900 to-slate-800 text-white transition-all duration-300 z-40 hidden md:flex flex-col shadow-2xl border-r border-white/5`}
            >
                {/* Header */}
                <div className="p-6 flex items-center justify-between">
                    <div className={`flex items-center gap-3 ${collapsed ? 'justify-center w-full' : ''}`}>
                        <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                            <FileText className="w-5 h-5" />
                        </div>
                        {!collapsed && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="font-bold text-xl bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent whitespace-nowrap"
                            >
                                Workspace
                            </motion.span>
                        )}
                    </div>
                    {!collapsed && (
                        <button
                            onClick={() => setCollapsed(true)}
                            className="p-1.5 hover:bg-slate-700/50 rounded-lg text-slate-400 hover:text-white transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 space-y-2 mt-4">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${isActive
                                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 shadow-lg shadow-violet-500/30 text-white'
                                    : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
                                    }`}
                            >
                                <div className="relative">
                                    <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                                    {item.label === 'Team' && unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
                                    )}
                                </div>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="font-medium whitespace-nowrap"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                                {collapsed && (
                                    <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                                        {item.label}
                                    </div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile */}
                <div className="p-4 border-t border-slate-700/50">
                    <div className={`flex items-center gap-3 p-3 rounded-xl bg-slate-700/30 ${collapsed ? 'justify-center' : ''}`}>
                        <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center font-bold text-sm shadow-inner flex-shrink-0">
                            {user?.username?.substring(0, 2).toUpperCase() || 'US'}
                        </div>
                        {!collapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate text-white">{user?.username}</p>
                                <p className="text-xs text-slate-400 truncate">Admin</p>
                            </div>
                        )}
                        {!collapsed && (
                            <button
                                onClick={logout}
                                className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-slate-400 transition-colors"
                                title="Logout"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* Mobile Overlay */}
            <AnimatePresence>
                {!collapsed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setCollapsed(true)}
                        className="md:hidden fixed inset-0 bg-black/50 z-30"
                    />
                )}
            </AnimatePresence>
        </>
    );
}
