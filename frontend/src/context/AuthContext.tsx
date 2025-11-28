"use client";

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

interface User {
    id: number;
    username: string;
    email: string;
}

interface AuthContextType {
    user: User | null;
    login: (token: string, user: User) => void;
    logout: () => void;
    loading: boolean;
    socket: any;
    unreadCount: number;
    setUnreadCount: (count: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState<any>(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        if (token && storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            connectSocket(parsedUser.id);
        }
        setLoading(false);
    }, []);

    const connectSocket = (userId: number) => {
        const newSocket = io('http://localhost:5000');
        newSocket.emit('user_connected', userId);

        newSocket.on('receive_message', (message: any) => {
            // Only increment if we are not in the chat (handled by UI)
            // For simplicity, we just increment here and let UI reset it
            setUnreadCount(prev => prev + 1);

            // Play notification sound
            const audio = new Audio('/notification.mp3'); // We need to add this file or use a data URI
            audio.play().catch(e => console.log('Audio play failed', e));
        });

        setSocket(newSocket);
    };

    const login = (token: string, user: User) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        connectSocket(user.id);
        router.push('/dashboard');
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        if (socket) socket.disconnect();
        setSocket(null);
        router.push('/');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, socket, unreadCount, setUnreadCount }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
