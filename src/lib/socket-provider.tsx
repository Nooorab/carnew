'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';

interface Notification {
    id: string;
    type: 'outbid' | 'auction_won' | 'auction_ending' | 'info';
    title: string;
    message: string;
    auctionId?: string;
    createdAt: Date;
    read: boolean;
}

interface SocketContextValue {
    socket: Socket | null;
    isConnected: boolean;
    notifications: Notification[];
    markAsRead: (id: string) => void;
    clearAll: () => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        // Only connect socket in browser
        if (typeof window === 'undefined') return;

        const newSocket = io({
            path: '/api/socket',
            addTrailingSlash: false,
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        newSocket.on('connect', () => {
            console.log('[SocketProvider] Connected');
            setIsConnected(true);
        });

        newSocket.on('disconnect', () => {
            console.log('[SocketProvider] Disconnected');
            setIsConnected(false);
        });

        // Global notifications
        newSocket.on('notification', (data: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
            const notification: Notification = {
                ...data,
                id: Date.now().toString(),
                createdAt: new Date(),
                read: false,
            };
            setNotifications((prev) => [notification, ...prev].slice(0, 20));
        });

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSocket(newSocket);
        // No state update here to prevent re-render
    }, []);

    const markAsRead = useCallback((id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    return (
        <SocketContext.Provider value={{ socket, isConnected, notifications, markAsRead, clearAll }}>
            {children}
        </SocketContext.Provider>
    );
}

export function useSocketContext() {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocketContext must be used within SocketProvider');
    }
    return context;
}
