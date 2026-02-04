import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Server-sent events for real-time auction updates
// This is a polling-based alternative that works with Next.js App Router
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const auctionId = searchParams.get('auctionId');

    if (!auctionId) {
        return NextResponse.json({ error: 'Auction ID required' }, { status: 400 });
    }

    try {
        const auction = await prisma.auction.findUnique({
            where: { id: auctionId },
            select: {
                id: true,
                currentBid: true,
                bidCount: true,
                reserveMet: true,
                endTime: true,
                status: true,
                _count: {
                    select: { bids: true },
                },
            },
        });

        if (!auction) {
            return NextResponse.json({ error: 'Auction not found' }, { status: 404 });
        }

        // Get latest bids
        const latestBids = await prisma.bid.findMany({
            where: { auctionId },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
                id: true,
                amount: true,
                createdAt: true,
                isAutoBid: true,
            },
        });

        return NextResponse.json({
            success: true,
            auction: {
                currentBid: auction.currentBid,
                bidCount: auction.bidCount,
                reserveMet: auction.reserveMet,
                endTime: auction.endTime,
                status: auction.status,
            },
            latestBids,
        }, {
            headers: {
                // Short cache for polling
                'Cache-Control': 'private, max-age=2',
            },
        });
    } catch (error) {
        console.error('Auction updates API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
