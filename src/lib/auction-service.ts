import { prisma } from '@/lib/db';
import { getBidIncrement } from '@/lib/utils';
import { getGlobalSocket } from '@/hooks/useSocket';
import { SessionUser } from '@/lib/auth';

export interface PlaceBidResult {
    success: boolean;
    error?: string;
    bid?: { id: string; amount: number; createdAt: Date };
    auction?: { newEndTime: Date; reserveMet: boolean };
    rateLimitHeader?: Record<string, string>;
    status?: number;
}

export async function placeBid(user: SessionUser, auctionId: string, amount: number, isMaxBid: boolean): Promise<PlaceBidResult> {
    // Get auction with transaction lock to prevent race conditions
    // Note: Prisma doesn't support pessimistic locking on findUnique easily without raw query, 
    // but we use transaction later. Reading here is fine for initial checks.
    const auction = await prisma.auction.findUnique({
        where: { id: auctionId },
        include: { vehicle: { select: { sellerId: true } } },
    });

    if (!auction) {
        return { success: false, error: 'Auction not found', status: 404 };
    }

    // Security: Prevent seller from bidding on own vehicle
    if (auction.vehicle.sellerId === user.id) {
        return { success: false, error: 'You cannot bid on your own vehicle', status: 403 };
    }

    // Check if auction is active
    if (auction.status !== 'active') {
        return { success: false, error: 'Auction is not active', status: 400 };
    }

    // Check if auction has ended
    const now = new Date();
    if (new Date(auction.endTime) < now) {
        return { success: false, error: 'Auction has ended', status: 400 };
    }

    // Calculate minimum bid
    const minBid = auction.currentBid > 0
        ? auction.currentBid + getBidIncrement(auction.currentBid)
        : auction.startingPrice;

    if (amount < minBid) {
        return { success: false, error: `Minimum bid is ${minBid.toLocaleString()} SYP`, status: 400 };
    }

    // Check user isn't already the highest bidder (prevent self-outbidding)
    const currentHighestBid = await prisma.bid.findFirst({
        where: { auctionId, isWinning: true },
        select: { userId: true },
    });

    if (currentHighestBid?.userId === user.id && !isMaxBid) {
        return { success: false, error: 'You are already the highest bidder', status: 400 };
    }

    // Perform bid in transaction
    const result = await prisma.$transaction(async (tx) => {
        // Create the bid
        const bid = await tx.bid.create({
            data: {
                auctionId,
                userId: user.id,
                amount,
                isAutoBid: isMaxBid,
                maxBidAmount: isMaxBid ? amount : null,
                isWinning: true,
            },
        });

        // Update previous winning bids
        await tx.bid.updateMany({
            where: {
                auctionId,
                id: { not: bid.id },
                isWinning: true,
            },
            data: { isWinning: false },
        });

        // Check if reserve is met
        const reserveMet = amount >= auction.reservePrice;

        // Calculate new end time (3.5 min extension if within threshold)
        const auctionEnd = new Date(auction.endTime);
        const timeRemaining = auctionEnd.getTime() - now.getTime();
        const extensionThreshold = 3.5 * 60 * 1000; // 3.5 minutes

        let newEndTime = auction.endTime;
        if (timeRemaining < extensionThreshold && timeRemaining > 0) {
            newEndTime = new Date(now.getTime() + extensionThreshold);
        }

        // Update auction
        await tx.auction.update({
            where: { id: auctionId },
            data: {
                currentBid: amount,
                bidCount: { increment: 1 },
                reserveMet,
                endTime: newEndTime,
            },
        });

        // Create notification for outbid users
        if (currentHighestBid && currentHighestBid.userId !== user.id) {
            await tx.notification.create({
                data: {
                    userId: currentHighestBid.userId,
                    type: 'bid_outbid',
                    title: 'You have been outbid',
                    message: `Someone placed a higher bid of ${amount.toLocaleString()} SYP`,
                    data: JSON.stringify({ auctionId, amount }),
                },
            });
        }

        // If auction end time was extended, notify seller and emit socket event
        if (newEndTime.getTime() !== auction.endTime.getTime()) {
            try {
                // Wrap in try-catch in case socket fails (especially in tests)
                const socket = getGlobalSocket();
                if (socket) {
                    socket.emit('time-extended', {
                        auctionId,
                        newEndTime: newEndTime.toISOString()
                    });
                }
            } catch (e) {
                console.error('Socket emit error:', e);
            }

            // Notify seller
            if (auction.vehicle.sellerId) {
                await tx.notification.create({
                    data: {
                        userId: auction.vehicle.sellerId,
                        type: 'info',
                        title: 'Auction Time Extended',
                        message: `Auction extended by 3.5 minutes due to last-minute bid`,
                        data: JSON.stringify({ auctionId, newEndTime }),
                        read: false,
                    },
                });
            }
        }

        return { bid, newEndTime, reserveMet };
    });

    return {
        success: true,
        bid: {
            id: result.bid.id,
            amount: result.bid.amount,
            createdAt: result.bid.createdAt,
        },
        auction: {
            newEndTime: result.newEndTime,
            reserveMet: result.reserveMet,
        }
    };
}
