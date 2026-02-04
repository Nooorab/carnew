import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { z } from 'zod';

/**
 * Notifications API
 * Manages user notifications for auction events
 * 
 * Security:
 * - All operations require authentication
 * - Users can only access their own notifications
 * - Input validation with Zod
 */

/**
 * GET /api/notifications
 * Returns user's notifications
 */
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Authentication required' },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const unreadOnly = searchParams.get('unread') === 'true';
        const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
        const offset = parseInt(searchParams.get('offset') || '0');

        // Build where clause
        const whereClause: Record<string, unknown> = {
            userId: user.id,
        };

        if (unreadOnly) {
            whereClause.read = false;
        }

        // Get unread count
        const unreadCount = await prisma.notification.count({
            where: {
                userId: user.id,
                read: false,
            },
        });

        // Get total count for pagination
        const totalCount = await prisma.notification.count({
            where: whereClause,
        });

        // Get notifications
        const notifications = await prisma.notification.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
        });

        const processedNotifications = notifications.map((notification) => {
            // Parse data JSON if present
            let data = null;
            if (notification.data) {
                try {
                    data = JSON.parse(notification.data);
                } catch {
                    data = null;
                }
            }

            return {
                id: notification.id,
                type: notification.type,
                title: notification.title,
                message: notification.message,
                read: notification.read,
                data,
                createdAt: notification.createdAt.toISOString(),
            };
        });

        return NextResponse.json({
            success: true,
            notifications: processedNotifications,
            unreadCount,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
        });
    } catch (error) {
        console.error('Notifications GET error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PATCH /api/notifications
 * Mark notifications as read
 */
const markReadSchema = z.object({
    notificationIds: z.array(z.string().uuid()).optional(),
    markAllRead: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Authentication required' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const validation = markReadSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Invalid request body' },
                { status: 400 }
            );
        }

        const { notificationIds, markAllRead } = validation.data;

        if (markAllRead) {
            // Mark all user's notifications as read
            await prisma.notification.updateMany({
                where: {
                    userId: user.id,
                    read: false,
                },
                data: {
                    read: true,
                },
            });
        } else if (notificationIds && notificationIds.length > 0) {
            // Mark specific notifications as read (only if they belong to user)
            await prisma.notification.updateMany({
                where: {
                    id: { in: notificationIds },
                    userId: user.id, // Security: only update user's own
                },
                data: {
                    read: true,
                },
            });
        } else {
            return NextResponse.json(
                { success: false, error: 'No notifications specified' },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Notifications marked as read',
        });
    } catch (error) {
        console.error('Notifications PATCH error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/notifications
 * Create a notification (internal use for system events)
 * In production, this would be restricted to internal services
 */
const createNotificationSchema = z.object({
    userId: z.string().uuid(),
    type: z.enum(['bid_placed', 'bid_outbid', 'auction_won', 'auction_ending', 'inspection_complete', 'vehicle_listed']),
    title: z.string().min(1).max(200),
    message: z.string().min(1).max(1000),
    data: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        // Only admin can create notifications (for now)
        if (!user || user.role !== 'admin') {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const validation = createNotificationSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { userId, type, title, message, data } = validation.data;

        // Verify target user exists
        const targetUser = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!targetUser) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 404 }
            );
        }

        const notification = await prisma.notification.create({
            data: {
                userId,
                type,
                title,
                message,
                data: data ? JSON.stringify(data) : null,
            },
        });

        return NextResponse.json({
            success: true,
            notification: {
                id: notification.id,
                type: notification.type,
                title: notification.title,
                createdAt: notification.createdAt.toISOString(),
            },
        });
    } catch (error) {
        console.error('Notifications POST error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
