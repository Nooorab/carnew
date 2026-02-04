import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit } from '@/lib/validation';
import { requireRole } from '@/lib/auth';

// Get admin dashboard stats
export async function GET(request: NextRequest) {
    try {
        const user = await requireRole(['admin']);

        const rateLimit = checkRateLimit(`admin:stats:${user.id}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
        }

        const [
            totalUsers,
            totalVehicles,
            activeAuctions,
            totalBids,
            pendingVehicles,
            completedAuctions,
            recentUsers,
            recentAuctions,
        ] = await Promise.all([
            prisma.user.count(),
            prisma.vehicle.count(),
            prisma.auction.count({ where: { status: 'active' } }),
            prisma.bid.count(),
            prisma.vehicle.count({ where: { status: 'pending' } }),
            prisma.auction.count({ where: { status: { in: ['ended', 'sold'] } } }),
            prisma.user.findMany({
                orderBy: { createdAt: 'desc' },
                take: 5,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    createdAt: true,
                },
            }),
            prisma.auction.findMany({
                where: { status: 'active' },
                orderBy: { endTime: 'asc' },
                take: 5,
                include: {
                    vehicle: {
                        select: {
                            make: true,
                            model: true,
                            year: true,
                        },
                    },
                },
            }),
        ]);

        return NextResponse.json({
            success: true,
            stats: {
                totalUsers,
                totalVehicles,
                activeAuctions,
                totalBids,
                pendingVehicles,
                completedAuctions,
            },
            recentUsers,
            recentAuctions,
        });
    } catch (error) {
        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: 'Admin access required' },
                { status: 403 }
            );
        }
        console.error('Admin stats API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
