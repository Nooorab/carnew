import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit, uuidSchema } from '@/lib/validation';
import { convertCurrency, calculateMonthlyLoan, calculateVAT, calculateSavingsPercentage } from '@/lib/financial-utils';

// Get single auction by ID (public)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Rate limit: 60 requests per minute
        const ip = request.headers.get('x-forwarded-for') || 'anonymous';
        const rateLimit = checkRateLimit(`auction:get:${ip}:${id}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
            );
        }

        // Validate ID format
        const idValidation = uuidSchema.safeParse(id);
        if (!idValidation.success) {
            return NextResponse.json(
                { success: false, error: 'Invalid auction ID format' },
                { status: 400 }
            );
        }

        const auction = await prisma.auction.findUnique({
            where: { id },
            include: {
                vehicle: {
                    include: {
                        seller: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        inspection: true,
                    },
                },
                bids: {
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                    select: {
                        id: true,
                        amount: true,
                        createdAt: true,
                        isAutoBid: true,
                    },
                },
            },
        });

        if (!auction) {
            return NextResponse.json(
                { success: false, error: 'Auction not found' },
                { status: 404 }
            );
        }

        // Calculate enhanced financial data
        const currentPrice = auction.currentBid > 0 ? auction.currentBid : auction.startingPrice;
        const currencyConversions = convertCurrency(currentPrice);
        const loanCalculation = calculateMonthlyLoan(currentPrice);
        const vatBreakdown = calculateVAT(currentPrice);
        const savingsPercentage = auction.dealershipPrice
            ? calculateSavingsPercentage(currentPrice, auction.dealershipPrice)
            : 0;

        // Parse JSON fields
        const parsedAuction = {
            ...auction,
            statusBadges: JSON.parse(auction.statusBadges || '[]'),
            vehicle: {
                ...auction.vehicle,
                images: JSON.parse(auction.vehicle.images || '[]'),
                equipment: JSON.parse(auction.vehicle.equipment || '[]'),
                facilities: JSON.parse(auction.vehicle.facilities || '[]'),
                serviceHistory: JSON.parse(auction.vehicle.serviceHistory || '[]'),
                inspection: auction.vehicle.inspection ? {
                    ...auction.vehicle.inspection,
                    engineGearbox: JSON.parse(auction.vehicle.inspection.engineGearbox || '{}'),
                    brakes: JSON.parse(auction.vehicle.inspection.brakes || '{}'),
                    techEquipment: JSON.parse(auction.vehicle.inspection.techEquipment || '{}'),
                    body: JSON.parse(auction.vehicle.inspection.body || '{}'),
                    interior: JSON.parse(auction.vehicle.inspection.interior || '{}'),
                    evBattery: auction.vehicle.inspection.evBattery
                        ? JSON.parse(auction.vehicle.inspection.evBattery)
                        : null,
                    tires: JSON.parse(auction.vehicle.inspection.tires || '[]'),
                    remarks: JSON.parse(auction.vehicle.inspection.remarks || '[]'),
                } : null,
            },
            // Enhanced financial data
            financialData: {
                currentPrice,
                currencyConversions,
                loanCalculation,
                vatBreakdown,
                dealershipPrice: auction.dealershipPrice,
                savingsPercentage,
                totalCost: currentPrice + auction.mediationFee,
            },
        };

        return NextResponse.json({
            success: true,
            auction: parsedAuction,
        });
    } catch (error) {
        console.error('Get auction API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
