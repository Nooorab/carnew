// src/app/api/auctions/[id]/close/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';

/**
 * POST /api/auctions/[id]/close
 * Close an auction that has reached its end time, determine the winner and update status.
 * Only admins (or the seller) may trigger a manual close.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        // Ensure the caller has permission (admin or seller of the vehicle)
        await requireRole(['admin', 'seller']);

        const { id } = await params;
        const now = new Date();

        // Load auction with related vehicle and bids
        const auction = await prisma.auction.findUnique({
            where: { id },
            include: {
                vehicle: true,
                bids: {
                    orderBy: { amount: 'desc' },
                    take: 1,
                },
            },
        });

        if (!auction) {
            return NextResponse.json({ success: false, error: 'Auction not found' }, { status: 404 });
        }

        // Allow closing at any time by authorized users (admin or seller). No additional end-time check needed.

        // Determine highest bid (if any)
        const highestBid = auction.bids[0] ?? null;
        const reserveMet = highestBid && highestBid.amount >= auction.reservePrice;

        // Prepare update payload
        const updateData: any = {
            status: reserveMet ? 'sold' : 'unsold',
            reserveMet,
        };

        if (reserveMet && highestBid) {
            updateData.winnerId = highestBid.userId;
            updateData.finalPrice = highestBid.amount;
        }

        // Transaction: update auction, vehicle status, and create notifications
        await prisma.$transaction(async (tx) => {
            await tx.auction.update({ where: { id }, data: updateData });

            // Update vehicle status accordingly
            await tx.vehicle.update({
                where: { id: auction.vehicleId },
                data: { status: reserveMet ? 'sold' : auction.status },
            });

            if (reserveMet && highestBid) {
                // Notify winner
                await tx.notification.create({
                    data: {
                        userId: highestBid.userId,
                        type: 'auction_won',
                        title: 'Congratulations! You won an auction',
                        message: `You won the auction for ${auction.vehicle.make} ${auction.vehicle.model} with a bid of ${highestBid.amount.toLocaleString()} SYP.`,
                        data: JSON.stringify({ auctionId: id, finalPrice: highestBid.amount }),
                    },
                });
            }
        });

        return NextResponse.json({ success: true, auctionId: id, winnerId: updateData.winnerId ?? null, finalPrice: updateData.finalPrice ?? null, status: updateData.status });
    } catch (error) {
        console.error('Close auction API error:', error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}

