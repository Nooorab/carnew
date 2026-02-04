import { Server as SocketIOServer } from 'socket.io';
import type { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HTTPServer): SocketIOServer {
    if (io) return io;

    io = new SocketIOServer(httpServer, {
        cors: {
            origin: process.env.NODE_ENV === 'production'
                ? process.env.NEXT_PUBLIC_APP_URL
                : 'http://localhost:3000',
            methods: ['GET', 'POST'],
            credentials: true,
        },
        path: '/api/socket',
        addTrailingSlash: false,
    });

    io.on('connection', (socket) => {
        console.log(`[Socket] Client connected: ${socket.id}`);

        // Join auction room
        socket.on('join-auction', (auctionId: string) => {
            socket.join(`auction:${auctionId}`);
            console.log(`[Socket] Client ${socket.id} joined auction:${auctionId}`);
        });

        // Leave auction room
        socket.on('leave-auction', (auctionId: string) => {
            socket.leave(`auction:${auctionId}`);
            console.log(`[Socket] Client ${socket.id} left auction:${auctionId}`);
        });

        // Handle disconnect
        socket.on('disconnect', (reason) => {
            console.log(`[Socket] Client disconnected: ${socket.id}, reason: ${reason}`);
        });
    });

    console.log('[Socket] WebSocket server initialized');
    return io;
}

export function getSocketServer(): SocketIOServer | null {
    return io;
}

// Broadcast new bid to all clients watching an auction
export function broadcastBid(auctionId: string, bidData: {
    id: string;
    amount: number;
    createdAt: Date;
    newEndTime?: Date;
    reserveMet: boolean;
    bidCount: number;
}) {
    if (!io) {
        console.warn('[Socket] Socket server not initialized');
        return;
    }

    io.to(`auction:${auctionId}`).emit('new-bid', {
        auctionId,
        ...bidData,
    });

    console.log(`[Socket] Broadcast bid to auction:${auctionId}`, bidData.amount);
}

// Broadcast auction end
export function broadcastAuctionEnd(auctionId: string, data: {
    winnerId?: string;
    finalPrice: number;
    reserveMet: boolean;
}) {
    if (!io) return;

    io.to(`auction:${auctionId}`).emit('auction-ended', {
        auctionId,
        ...data,
    });
}

// Broadcast auction time extension
export function broadcastTimeExtension(auctionId: string, newEndTime: Date) {
    if (!io) return;

    io.to(`auction:${auctionId}`).emit('time-extended', {
        auctionId,
        newEndTime,
    });
}

// Get online viewer count for an auction
export async function getAuctionViewerCount(auctionId: string): Promise<number> {
    if (!io) return 0;

    const room = io.sockets.adapter.rooms.get(`auction:${auctionId}`);
    return room?.size || 0;
}
