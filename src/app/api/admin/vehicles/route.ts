import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { checkRateLimit, vehicleSchema } from '@/lib/validation';

// Get all vehicles (admin only)
export async function GET(request: NextRequest) {
    try {
        // Check admin/inspector role
        const user = await requireRole(['admin', 'inspector']);

        const rateLimit = checkRateLimit(`admin:vehicles:list:${user.id}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');

        const where: Record<string, unknown> = {};
        if (status) where.status = status;

        const [vehicles, total] = await Promise.all([
            prisma.vehicle.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    seller: { select: { name: true, email: true } },
                    inspection: { select: { overallScore: true, certified: true, status: true } },
                },
            }),
            prisma.vehicle.count({ where }),
        ]);

        return NextResponse.json({
            success: true,
            vehicles,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: (error as Error).message },
                { status: (error as Error).message === 'Unauthorized' ? 401 : 403 }
            );
        }
        console.error('Get vehicles API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Create a new vehicle (admin only)
export async function POST(request: NextRequest) {
    try {
        const user = await requireRole(['admin', 'seller']);

        const body = await request.json();
        const validation = vehicleSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const data = validation.data;

        // Check for duplicate VIN
        const existingVehicle = await prisma.vehicle.findUnique({
            where: { vin: data.vin },
        });
        if (existingVehicle) {
            return NextResponse.json(
                { success: false, error: 'Vehicle with this VIN already exists' },
                { status: 400 }
            );
        }

        const vehicle = await prisma.vehicle.create({
            data: {
                make: data.make,
                model: data.model,
                year: data.year,
                vin: data.vin,
                mileage: data.mileage,
                fuelType: data.fuelType,
                transmission: data.transmission,
                power: data.power,
                engineSize: data.engineSize,
                color: data.color,
                interiorColor: data.interiorColor,
                doors: data.doors,
                seats: data.seats,
                driveType: data.driveType,
                bodyType: data.bodyType,
                regNumber: data.regNumber,
                firstRegDate: data.firstRegDate ? new Date(data.firstRegDate) : null,
                sellerType: data.sellerType,
                sellerId: user.id,
                images: JSON.stringify(data.images || []),
                equipment: JSON.stringify(data.equipment || []),
                status: 'pending',
            },
        });

        return NextResponse.json({ success: true, vehicle }, { status: 201 });
    } catch (error) {
        if ((error as Error).message === 'Unauthorized' || (error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: (error as Error).message },
                { status: (error as Error).message === 'Unauthorized' ? 401 : 403 }
            );
        }
        console.error('Create vehicle API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
