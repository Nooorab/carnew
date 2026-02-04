import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

/**
 * GET /api/user/bids
 * Returns authenticated user's bid history with auction details
 * 
 * Security:
 * - Requires authentication
 * - Only returns data for the authenticated user
 * - Limits results to prevent data exposure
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
        const status = searchParams.get('status') || 'all'; // all, active, won, lost
        const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50); // Max 50
        const offset = parseInt(searchParams.get('offset') || '0');

        // Build where clause based on status filter
        const whereClause: Record<string, unknown> = {
            userId: user.id,
        };

        if (status === 'active') {
            whereClause.auction = {
                status: 'active',
                endTime: { gt: new Date() },
            };
        } else if (status === 'won') {
            whereClause.auction = {
                winnerId: user.id,
                status: { in: ['ended', 'sold'] },
            };
        } else if (status === 'lost') {
            whereClause.auction = {
                winnerId: { not: user.id },
                status: { in: ['ended', 'sold', 'unsold'] },
            };
        }

        // Get total count for pagination
        const totalCount = await prisma.bid.count({
            where: whereClause,
        });

        // Get bids with auction and vehicle details
        const bids = await prisma.bid.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
            include: {
                auction: {
                    include: {
                        vehicle: {
                            select: {
                                id: true,
                                make: true,
                                model: true,
                                year: true,
                                images: true,
                            },
                        },
                    },
                },
            },
        });

        // Process bids to add status and format data
        const processedBids = bids.map((bid) => {
            const isWinning = bid.auction.status === 'active' && bid.amount >= bid.auction.currentBid;
            const isWon = bid.auction.winnerId === user.id;
            const isEnded = ['ended', 'sold', 'unsold'].includes(bid.auction.status);

            let bidStatus: 'winning' | 'outbid' | 'won' | 'lost' | 'active';
            if (isWon) {
                bidStatus = 'won';
            } else if (isEnded) {
                bidStatus = 'lost';
            } else if (isWinning) {
                bidStatus = 'winning';
            } else if (bid.auction.status === 'active') {
                bidStatus = 'outbid';
            } else {
                bidStatus = 'active';
            }

            // Parse vehicle images
            let images: string[] = [];
            try {
                images = JSON.parse(bid.auction.vehicle.images || '[]');
            } catch {
                images = [];
            }

            return {
                id: bid.id,
                amount: bid.amount,
                maxBidAmount: bid.maxBidAmount,
                isAutoBid: bid.isAutoBid,
                createdAt: bid.createdAt.toISOString(),
                status: bidStatus,
                auction: {
                    id: bid.auction.id,
                    currentBid: bid.auction.currentBid,
                    endTime: bid.auction.endTime.toISOString(),
                    status: bid.auction.status,
                    location: bid.auction.location,
                },
                vehicle: {
                    id: bid.auction.vehicle.id,
                    make: bid.auction.vehicle.make,
                    model: bid.auction.vehicle.model,
                    year: bid.auction.vehicle.year,
                    image: images[0] || null,
                },
            };
        });

        return NextResponse.json({
            success: true,
            bids: processedBids,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
        });
    } catch (error) {
        console.error('User bids API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
