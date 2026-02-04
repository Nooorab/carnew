import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { z } from 'zod';

/**
 * Watchlist API
 * Allows users to save auctions to watch later
 * 
 * Security:
 * - All operations require authentication
 * - Users can only access their own watchlist
 * - Input validation with Zod
 * - Prevents duplicates
 */

// Validation schema for adding to watchlist
const addToWatchlistSchema = z.object({
    auctionId: z.string().uuid('Invalid auction ID format'),
});

/**
 * GET /api/watchlist
 * Returns user's watchlist with auction details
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
        const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
        const offset = parseInt(searchParams.get('offset') || '0');

        // Get total count
        const totalCount = await prisma.watchlist.count({
            where: { userId: user.id },
        });

        // Get watchlist items with auction and vehicle details
        const watchlistItems = await prisma.watchlist.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
        });

        // Get auction details for each watchlist item
        const auctionIds = watchlistItems.map((w) => w.auctionId);
        const auctions = await prisma.auction.findMany({
            where: { id: { in: auctionIds } },
            include: {
                vehicle: {
                    select: {
                        id: true,
                        make: true,
                        model: true,
                        year: true,
                        mileage: true,
                        images: true,
                    },
                },
            },
        });

        // Map watchlist items to include auction data
        const items = watchlistItems.map((item) => {
            const auction = auctions.find((a) => a.id === item.auctionId);
            if (!auction) return null;

            let images: string[] = [];
            try {
                images = JSON.parse(auction.vehicle.images || '[]');
            } catch {
                images = [];
            }

            return {
                id: item.id,
                addedAt: item.createdAt.toISOString(),
                auction: {
                    id: auction.id,
                    currentBid: auction.currentBid,
                    bidCount: auction.bidCount,
                    endTime: auction.endTime.toISOString(),
                    status: auction.status,
                    location: auction.location,
                },
                vehicle: {
                    id: auction.vehicle.id,
                    make: auction.vehicle.make,
                    model: auction.vehicle.model,
                    year: auction.vehicle.year,
                    mileage: auction.vehicle.mileage,
                    image: images[0] || null,
                },
            };
        }).filter(Boolean);

        return NextResponse.json({
            success: true,
            watchlist: items,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
        });
    } catch (error) {
        console.error('Watchlist GET error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/watchlist
 * Add an auction to watchlist
 */
export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Authentication required' },
                { status: 401 }
            );
        }

        const body = await request.json();

        // Validate input
        const validation = addToWatchlistSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { auctionId } = validation.data;

        // Check if auction exists
        const auction = await prisma.auction.findUnique({
            where: { id: auctionId },
        });

        if (!auction) {
            return NextResponse.json(
                { success: false, error: 'Auction not found' },
                { status: 404 }
            );
        }

        // Check if already in watchlist (using upsert to prevent race conditions)
        const watchlistItem = await prisma.watchlist.upsert({
            where: {
                userId_auctionId: {
                    userId: user.id,
                    auctionId,
                },
            },
            update: {}, // No update if exists
            create: {
                userId: user.id,
                auctionId,
            },
        });

        return NextResponse.json({
            success: true,
            watchlistItem: {
                id: watchlistItem.id,
                auctionId: watchlistItem.auctionId,
                addedAt: watchlistItem.createdAt.toISOString(),
            },
        });
    } catch (error) {
        console.error('Watchlist POST error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/watchlist
 * Remove an auction from watchlist
 */
export async function DELETE(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Authentication required' },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const auctionId = searchParams.get('auctionId');

        if (!auctionId) {
            return NextResponse.json(
                { success: false, error: 'Auction ID required' },
                { status: 400 }
            );
        }

        // Validate UUID format
        const uuidValidation = z.string().uuid().safeParse(auctionId);
        if (!uuidValidation.success) {
            return NextResponse.json(
                { success: false, error: 'Invalid auction ID format' },
                { status: 400 }
            );
        }

        // Delete from watchlist (only if belongs to user)
        await prisma.watchlist.deleteMany({
            where: {
                userId: user.id,
                auctionId,
            },
        });

        return NextResponse.json({
            success: true,
            message: 'Removed from watchlist',
        });
    } catch (error) {
        console.error('Watchlist DELETE error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
