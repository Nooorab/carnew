import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { bidSchema, checkRateLimit } from '@/lib/validation';
import { placeBid } from '@/lib/auction-service';

// Place a bid
export async function POST(request: NextRequest) {
    try {
        // Check authentication first
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Authentication required' },
                { status: 401 }
            );
        }

        // Rate limiting: 30 bids per user per minute (prevent bid spamming)
        const rateLimit = checkRateLimit(`bid:${user.id}`, 30, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many bids. Please slow down.' },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': '30',
                        'X-RateLimit-Remaining': '0',
                        'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)),
                    }
                }
            );
        }

        const body = await request.json();
        const validation = bidSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const { auctionId, amount, isMaxBid } = validation.data;

        // Use service to place bid
        const result = await placeBid(user, auctionId, amount, isMaxBid);

        if (!result.success) {
            return NextResponse.json(
                { success: false, error: result.error },
                {
                    status: result.status || 400,
                    headers: {
                        'X-RateLimit-Limit': '30',
                        'X-RateLimit-Remaining': String(rateLimit.remaining),
                    }
                }
            );
        }

        return NextResponse.json({
            success: true,
            bid: result.bid,
            auction: result.auction,
        }, {
            headers: {
                'X-RateLimit-Limit': '30',
                'X-RateLimit-Remaining': String(rateLimit.remaining),
            }
        });
    } catch (error) {
        console.error('Bid API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Get bids for an auction
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auctionId = searchParams.get('auctionId');

        if (!auctionId) {
            return NextResponse.json(
                { success: false, error: 'Auction ID required' },
                { status: 400 }
            );
        }

        // Validate UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(auctionId)) {
            return NextResponse.json(
                { success: false, error: 'Invalid auction ID format' },
                { status: 400 }
            );
        }

        const bids = await prisma.bid.findMany({
            where: { auctionId },
            orderBy: { createdAt: 'desc' },
            take: 50,
            select: {
                id: true,
                amount: true,
                isAutoBid: true,
                createdAt: true,
                // Don't expose user details for privacy
            },
        });

        return NextResponse.json({
            success: true,
            bids,
            // Cache for 5 seconds to reduce database load
        }, {
            headers: {
                'Cache-Control': 'private, max-age=5',
            }
        });
    } catch (error) {
        console.error('Get bids API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
