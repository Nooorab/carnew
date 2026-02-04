import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { z } from 'zod';

const vehicleSchema = z.object({
    make: z.string().min(1, 'Make is required'),
    model: z.string().min(1, 'Model is required'),
    year: z.number().int().min(1990).max(new Date().getFullYear() + 1),
    mileage: z.number().int().min(0),
    vin: z.string().min(17).max(17, 'VIN must be 17 characters'),
    fuelType: z.enum(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plugin Hybrid']),
    transmission: z.enum(['Automatic', 'Manual']),
    power: z.string(),
    engineSize: z.string().optional(),
    color: z.string().min(1, 'Color is required'),
    interiorColor: z.string().optional(),
    doors: z.number().int().min(2).max(5).default(5),
    seats: z.number().int().min(2).max(9).default(5),
    driveType: z.enum(['FWD', 'RWD', 'AWD']).default('FWD'),
    bodyType: z.enum(['SUV', 'Sedan', 'Hatchback', 'Wagon', 'Coupe', 'Convertible', 'Pickup', 'Van']),
    regNumber: z.string().optional(),
    equipment: z.array(z.string()).default([]),
    images: z.array(z.string()).default([]),
});

// Submit vehicle for auction (seller only)
export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Any authenticated user can be a seller
        const body = await request.json();
        const validation = vehicleSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const data = validation.data;

        // Check VIN uniqueness
        const existingVehicle = await prisma.vehicle.findUnique({
            where: { vin: data.vin },
        });

        if (existingVehicle) {
            return NextResponse.json(
                { success: false, error: 'A vehicle with this VIN already exists' },
                { status: 400 }
            );
        }

        // Create vehicle
        const vehicle = await prisma.vehicle.create({
            data: {
                sellerId: user.id,
                make: data.make,
                model: data.model,
                year: data.year,
                mileage: data.mileage,
                vin: data.vin,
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
                equipment: JSON.stringify(data.equipment),
                images: JSON.stringify(data.images),
                status: 'pending', // Will be 'inspected' after inspector approves
                sellerType: user.role === 'seller' ? 'dealer' : 'private',
            },
        });

        // Update user role to seller if not already
        if (user.role === 'user') {
            await prisma.user.update({
                where: { id: user.id },
                data: { role: 'seller' },
            });
        }

        return NextResponse.json({
            success: true,
            vehicle: {
                id: vehicle.id,
                make: vehicle.make,
                model: vehicle.model,
                year: vehicle.year,
            },
            message: 'Vehicle submitted successfully. An inspector will review it shortly.',
        }, { status: 201 });
    } catch (error) {
        console.error('Submit vehicle API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Get seller's vehicles
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const vehicles = await prisma.vehicle.findMany({
            where: { sellerId: user.id },
            orderBy: { createdAt: 'desc' },
            include: {
                inspection: {
                    select: {
                        overallScore: true,
                        status: true,
                    },
                },
                auction: {
                    select: {
                        id: true,
                        status: true,
                        currentBid: true,
                        bidCount: true,
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            vehicles: vehicles.map(v => ({
                ...v,
                images: JSON.parse(v.images || '[]'),
                equipment: JSON.parse(v.equipment || '[]'),
            })),
        });
    } catch (error) {
        console.error('Get seller vehicles API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
