'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

interface BidUpdate {
    auctionId: string;
    id: string;
    amount: number;
    createdAt: string;
    newEndTime?: string;
    reserveMet: boolean;
    bidCount: number;
}

interface AuctionEndData {
    auctionId: string;
    winnerId?: string;
    finalPrice: number;
    reserveMet: boolean;
}

interface TimeExtensionData {
    auctionId: string;
    newEndTime: string;
}

interface UseSocketOptions {
    auctionId: string;
    onNewBid?: (bid: BidUpdate) => void;
    onAuctionEnd?: (data: AuctionEndData) => void;
    onTimeExtension?: (data: TimeExtensionData) => void;
    onViewerCountChange?: (count: number) => void;
}

export function useSocket({
    auctionId,
    onNewBid,
    onAuctionEnd,
    onTimeExtension,
    onViewerCountChange,
}: UseSocketOptions) {
    const socketRef = useRef<Socket | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [viewerCount, setViewerCount] = useState(0);

    // Using refs for callbacks to separate connection logic from callback updates
    const onNewBidRef = useRef(onNewBid);
    const onAuctionEndRef = useRef(onAuctionEnd);
    const onTimeExtensionRef = useRef(onTimeExtension);
    const onViewerCountRef = useRef(onViewerCountChange);

    useEffect(() => {
        onNewBidRef.current = onNewBid;
        onAuctionEndRef.current = onAuctionEnd;
        onTimeExtensionRef.current = onTimeExtension;
        onViewerCountRef.current = onViewerCountChange;
    }, [onNewBid, onAuctionEnd, onTimeExtension, onViewerCountChange]);

    // Socket lifecycle management
    useEffect(() => {
        // Initialize socket
        const newSocket = io({
            path: '/api/socket',
            addTrailingSlash: false,
            transports: ['websocket', 'polling'],
        });

        socketRef.current = newSocket;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSocket(newSocket);

        newSocket.on('connect', () => {
            console.log('[Socket] Connected');
            setIsConnected(true);
            newSocket.emit('join-auction', auctionId);
        });

        newSocket.on('disconnect', () => {
            console.log('[Socket] Disconnected');
            setIsConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            console.error('[Socket] Connection error:', err.message);
        });

        // Use a setup function for listeners to use latest refs
        const setupListeners = () => {
            // We can't easily re-bind listeners without re-connecting if we rely solely on socket.on
            // inside this effect.
            // BUT: since we use refs inside the handlers, we can define handlers ONCE here.

            newSocket.on('new-bid', (bid: BidUpdate) => {
                console.log('[Socket] New bid received:', bid);
                onNewBidRef.current?.(bid);
            });

            newSocket.on('auction-ended', (data: AuctionEndData) => {
                console.log('[Socket] Auction ended:', data);
                onAuctionEndRef.current?.(data);
            });

            newSocket.on('time-extended', (data: TimeExtensionData) => {
                console.log('[Socket] Time extended:', data);
                onTimeExtensionRef.current?.(data);
            });

            newSocket.on('viewer-count', (count: number) => {
                setViewerCount(count);
                onViewerCountRef.current?.(count);
            });
        };

        setupListeners();

        // Cleanup
        return () => {
            if (newSocket) {
                newSocket.emit('leave-auction', auctionId);
                newSocket.off('connect');
                newSocket.off('disconnect');
                newSocket.off('new-bid');
                newSocket.off('auction-ended');
                newSocket.off('time-extended');
                newSocket.off('viewer-count');
                newSocket.disconnect();
            }
            socketRef.current = null;
        };
    }, [auctionId]); // Only Re-connect if auctionId changes

    return {
        isConnected,
        viewerCount,
        socket,
    };
}

// Singleton socket for global notifications (user's bids, watchlist updates)
let globalSocket: Socket | null = null;

export function getGlobalSocket(): Socket {
    if (!globalSocket) {
        globalSocket = io({
            path: '/api/socket',
            addTrailingSlash: false,
            transports: ['websocket', 'polling'],
            autoConnect: false,
        });
    }
    return globalSocket;
}

export function useGlobalNotifications(userId?: string) {
    const [notifications, setNotifications] = useState<{ id: string; message: string; type: string }[]>([]);

    useEffect(() => {
        if (!userId) return;

        const socket = getGlobalSocket();

        if (!socket.connected) {
            socket.connect();
        }

        socket.emit('join-user', userId);

        socket.on('notification', (notification: { id: string; message: string; type: string }) => {
            setNotifications((prev) => [notification, ...prev].slice(0, 10));
        });

        socket.on('outbid', (data: { auctionId: string; amount: number }) => {
            setNotifications((prev) => [
                {
                    id: Date.now().toString(),
                    message: `You have been outbid! New bid: ${data.amount.toLocaleString()} SYP`,
                    type: 'outbid',
                },
                ...prev,
            ].slice(0, 10));
        });

        return () => {
            socket.emit('leave-user', userId);
        };
    }, [userId]);

    return { notifications };
}
