import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit } from '@/lib/validation';
import { getCurrentUser } from '@/lib/auth';

/**
 * GET /api/seller/vehicles
 * Returns vehicles submitted by the authenticated seller
 * 
 * Security:
 * - Requires authentication
 * - Only returns vehicles belonging to the authenticated user
 * - Includes inspection and auction status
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

        // Only sellers and admins can access
        if (!['seller', 'admin', 'user'].includes(user.role)) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 403 }
            );
        }

        const rateLimit = checkRateLimit(`seller:vehicles:${user.id}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
            );
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status'); // pending, inspected, listed, sold
        const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
        const offset = parseInt(searchParams.get('offset') || '0');

        // Build where clause
        const whereClause: Record<string, unknown> = {
            sellerId: user.id,
        };

        if (status) {
            whereClause.status = status;
        }

        // Get total count
        const totalCount = await prisma.vehicle.count({
            where: whereClause,
        });

        // Get vehicles with inspection and auction data
        const vehicles = await prisma.vehicle.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
            include: {
                inspection: {
                    select: {
                        id: true,
                        status: true,
                        overallScore: true,
                        certified: true,
                        certifiedPlus: true,
                        inspectedAt: true,
                    },
                },
                auction: {
                    select: {
                        id: true,
                        status: true,
                        currentBid: true,
                        bidCount: true,
                        startTime: true,
                        endTime: true,
                        finalPrice: true,
                    },
                },
            },
        });

        // Process vehicles with status information
        const processedVehicles = vehicles.map((vehicle) => {
            // Determine overall status
            let overallStatus: string;
            let statusColor: string;
            let statusMessage: { en: string; ar: string };

            if (vehicle.auction?.status === 'sold') {
                overallStatus = 'sold';
                statusColor = 'green';
                statusMessage = { en: 'Vehicle sold', ar: 'تم البيع' };
            } else if (vehicle.auction?.status === 'active') {
                overallStatus = 'auction_active';
                statusColor = 'blue';
                statusMessage = { en: 'Auction in progress', ar: 'المزاد جارٍ' };
            } else if (vehicle.inspection?.status === 'completed') {
                overallStatus = 'inspected';
                statusColor = 'purple';
                statusMessage = { en: 'Awaiting auction', ar: 'بانتظار المزاد' };
            } else if (vehicle.inspection?.status === 'in_progress') {
                overallStatus = 'inspecting';
                statusColor = 'yellow';
                statusMessage = { en: 'Being inspected', ar: 'قيد الفحص' };
            } else {
                overallStatus = 'pending';
                statusColor = 'gray';
                statusMessage = { en: 'Awaiting inspection', ar: 'بانتظار الفحص' };
            }

            // Parse images
            let images: string[] = [];
            try {
                images = JSON.parse(vehicle.images || '[]');
            } catch {
                images = [];
            }

            return {
                id: vehicle.id,
                make: vehicle.make,
                model: vehicle.model,
                year: vehicle.year,
                vin: vehicle.vin,
                mileage: vehicle.mileage,
                color: vehicle.color,
                image: images[0] || null,
                status: vehicle.status,
                overallStatus,
                statusColor,
                statusMessage,
                createdAt: vehicle.createdAt.toISOString(),
                inspection: vehicle.inspection ? {
                    id: vehicle.inspection.id,
                    status: vehicle.inspection.status,
                    score: vehicle.inspection.overallScore,
                    certified: vehicle.inspection.certified,
                    inspectedAt: vehicle.inspection.inspectedAt?.toISOString() || null,
                } : null,
                auction: vehicle.auction ? {
                    id: vehicle.auction.id,
                    status: vehicle.auction.status,
                    currentBid: vehicle.auction.currentBid,
                    bidCount: vehicle.auction.bidCount,
                    startTime: vehicle.auction.startTime.toISOString(),
                    endTime: vehicle.auction.endTime.toISOString(),
                    finalPrice: vehicle.auction.finalPrice,
                } : null,
            };
        });

        // Get summary stats
        const stats = {
            total: totalCount,
            pending: vehicles.filter((v) => v.status === 'pending').length,
            inspected: vehicles.filter((v) => v.status === 'inspected').length,
            listed: vehicles.filter((v) => v.auction?.status === 'active').length,
            sold: vehicles.filter((v) => v.auction?.status === 'sold').length,
        };

        return NextResponse.json({
            success: true,
            vehicles: processedVehicles,
            stats,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
        });
    } catch (error) {
        console.error('Seller vehicles API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
