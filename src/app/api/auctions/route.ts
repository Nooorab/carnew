import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { auctionSchema, checkRateLimit } from '@/lib/validation';



// Get all auctions (public)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        // Rate limit: 60 requests per minute
        const ip = request.headers.get('x-forwarded-for') || 'anonymous';
        const rateLimit = checkRateLimit(`auctions:list:${ip}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
            );
        }

        const status = searchParams.get('status') || 'active';
        const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20') || 20));

        const where: Record<string, unknown> = {};
        if (status !== 'all') where.status = status;

        const [auctions, total] = await Promise.all([
            prisma.auction.findMany({
                where,
                orderBy: { endTime: 'asc' },
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    vehicle: {
                        select: {
                            make: true,
                            model: true,
                            year: true,
                            mileage: true,
                            fuelType: true,
                            transmission: true,
                            images: true,
                        },
                    },
                },
            }),
            prisma.auction.count({ where }),
        ]);

        // Parse vehicle images
        const auctionsWithParsedImages = auctions.map((auction) => ({
            ...auction,
            vehicle: {
                ...auction.vehicle,
                images: JSON.parse(auction.vehicle.images || '[]'),
            },
        }));

        return NextResponse.json({
            success: true,
            auctions: auctionsWithParsedImages,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get auctions API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Create a new auction (admin only)
export async function POST(request: NextRequest) {
    try {
        const user = await requireRole(['admin']);

        // Rate limit: 20 creations per hour (admin-only but good practice)
        const rateLimit = checkRateLimit(`auctions:create:${user.id}`, 20, 60 * 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
            );
        }

        const body = await request.json();
        const validation = auctionSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || "Validation failed" },
                { status: 400 }
            );
        }

        const data = validation.data;

        // Validate reserve price > starting price
        if (data.reservePrice < data.startingPrice) {
            return NextResponse.json(
                { success: false, error: 'Reserve price must be greater than or equal to starting price' },
                { status: 400 }
            );
        }

        // Validate end time > start time
        const startTime = new Date(data.startTime);
        const endTime = new Date(data.endTime);
        if (endTime <= startTime) {
            return NextResponse.json(
                { success: false, error: 'End time must be after start time' },
                { status: 400 }
            );
        }

        // Check vehicle exists and is inspected
        const vehicle = await prisma.vehicle.findUnique({
            where: { id: data.vehicleId },
            include: { inspection: true },
        });

        if (!vehicle) {
            return NextResponse.json(
                { success: false, error: 'Vehicle not found' },
                { status: 404 }
            );
        }

        if (!vehicle.inspection || vehicle.inspection.status !== 'completed') {
            return NextResponse.json(
                { success: false, error: 'Vehicle must be inspected before listing' },
                { status: 400 }
            );
        }

        // Check vehicle doesn't already have an active auction
        const existingAuction = await prisma.auction.findFirst({
            where: {
                vehicleId: data.vehicleId,
                status: { in: ['scheduled', 'active'] },
            },
        });

        if (existingAuction) {
            return NextResponse.json(
                { success: false, error: 'Vehicle already has an active auction' },
                { status: 400 }
            );
        }

        // Determine initial status
        const now = new Date();
        const status = startTime <= now ? 'active' : 'scheduled';

        const auction = await prisma.auction.create({
            data: {
                vehicleId: data.vehicleId,
                startingPrice: data.startingPrice,
                reservePrice: data.reservePrice,
                startTime,
                endTime,
                location: data.location,
                mediationFee: data.mediationFee,
                status,
            },
        });

        // Update vehicle status
        await prisma.vehicle.update({
            where: { id: data.vehicleId },
            data: { status: 'listed' },
        });

        return NextResponse.json({ success: true, auction }, { status: 201 });
    } catch (error) {
        if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: (error as Error).message },
                { status: (error as Error).message === 'Unauthorized' ? 401 : 403 }
            );
        }
        console.error('Create auction API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
