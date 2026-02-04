import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit } from '@/lib/validation';
import { getCurrentUser } from '@/lib/auth';

/**
 * GET /api/user/stats
 * Returns authenticated user's dashboard statistics
 * 
 * Security:
 * - Requires authentication
 * - Only returns data for the authenticated user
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

        const rateLimit = checkRateLimit(`user:stats:${user.id}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
            );
        }

        // Get active bids count (bids on auctions that are still active)
        const activeBidsCount = await prisma.bid.count({
            where: {
                userId: user.id,
                auction: {
                    status: 'active',
                    endTime: { gt: new Date() },
                },
            },
        });

        // Get won auctions count
        const wonAuctionsCount = await prisma.auction.count({
            where: {
                winnerId: user.id,
                status: { in: ['ended', 'sold'] },
            },
        });

        // Get watchlist count
        const watchlistCount = await prisma.watchlist.count({
            where: {
                userId: user.id,
            },
        });

        // Get total bids placed
        const totalBidsCount = await prisma.bid.count({
            where: {
                userId: user.id,
            },
        });

        // Get amount spent on won auctions
        const wonAuctions = await prisma.auction.findMany({
            where: {
                winnerId: user.id,
                status: { in: ['ended', 'sold'] },
            },
            select: {
                finalPrice: true,
            },
        });

        const totalSpent = wonAuctions.reduce((sum, a) => sum + (a.finalPrice || 0), 0);

        return NextResponse.json({
            success: true,
            stats: {
                activeBids: activeBidsCount,
                wonAuctions: wonAuctionsCount,
                watchlist: watchlistCount,
                totalBids: totalBidsCount,
                totalSpent,
            },
        });
    } catch (error) {
        console.error('User stats API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
