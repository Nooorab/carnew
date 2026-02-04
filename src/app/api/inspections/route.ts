import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { z } from 'zod';

const inspectionSchema = z.object({
    overallScore: z.number().int().min(0).max(100),
    engineGearbox: z.object({
        status: z.enum(['pass', 'warning', 'fail']),
        score: z.number().int().min(0).max(100),
        notes: z.string(),
    }),
    brakes: z.object({
        status: z.enum(['pass', 'warning', 'fail']),
        score: z.number().int().min(0).max(100),
        notes: z.string(),
    }),
    techEquipment: z.object({
        status: z.enum(['pass', 'warning', 'fail']),
        score: z.number().int().min(0).max(100),
        notes: z.string(),
    }),
    body: z.object({
        status: z.enum(['pass', 'warning', 'fail']),
        score: z.number().int().min(0).max(100),
        notes: z.string(),
    }),
    interior: z.object({
        status: z.enum(['pass', 'warning', 'fail']),
        score: z.number().int().min(0).max(100),
        notes: z.string(),
    }),
    tires: z.array(z.object({
        position: z.string(),
        depth: z.number(),
        brand: z.string().optional(),
        size: z.string().optional(),
    })),
    remarks: z.array(z.string()).default([]),
    certified: z.boolean().default(false),
    certifiedPlus: z.boolean().default(false),
});

// Get pending vehicles for inspection or completed inspections
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user || !['inspector', 'admin'].includes(user.role)) {
            return NextResponse.json(
                { success: false, error: 'Inspectors only' },
                { status: 403 }
            );
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'pending';
        const completed = searchParams.get('completed') === 'true';
        const limit = parseInt(searchParams.get('limit') || '10');

        // If requesting completed inspections
        if (completed) {
            const inspections = await prisma.inspection.findMany({
                where: {
                    status: 'completed',
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
                include: {
                    vehicle: {
                        select: {
                            id: true,
                            make: true,
                            model: true,
                            year: true,
                        },
                    },
                },
            });

            return NextResponse.json({
                success: true,
                inspections: inspections.map(i => ({
                    id: i.id,
                    overallScore: i.overallScore,
                    certified: i.certified,
                    certifiedPlus: i.certifiedPlus,
                    createdAt: i.createdAt.toISOString(),
                    vehicle: i.vehicle,
                })),
            });
        }

        // Otherwise return pending vehicles
        const vehicles = await prisma.vehicle.findMany({
            where: {
                status: status === 'all' ? undefined : status,
            },
            orderBy: { createdAt: 'desc' },
            include: {
                seller: {
                    select: {
                        name: true,
                        phone: true,
                    },
                },
                inspection: {
                    select: {
                        id: true,
                        status: true,
                        overallScore: true,
                        inspectorId: true,
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            vehicles: vehicles.map(v => ({
                ...v,
                images: JSON.parse(v.images || '[]'),
            })),
        });
    } catch (error) {
        console.error('Get inspection vehicles API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Submit inspection for a vehicle
export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user || user.role !== 'inspector') {
            return NextResponse.json(
                { success: false, error: 'Inspectors only' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { vehicleId, ...inspectionData } = body;

        if (!vehicleId) {
            return NextResponse.json(
                { success: false, error: 'Vehicle ID is required' },
                { status: 400 }
            );
        }

        const validation = inspectionSchema.safeParse(inspectionData);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const data = validation.data;

        // Check vehicle exists
        const vehicle = await prisma.vehicle.findUnique({
            where: { id: vehicleId },
            include: { inspection: true },
        });

        if (!vehicle) {
            return NextResponse.json(
                { success: false, error: 'Vehicle not found' },
                { status: 404 }
            );
        }

        // Create or update inspection
        const inspection = await prisma.inspection.upsert({
            where: { vehicleId },
            create: {
                vehicleId,
                inspectorId: user.id,
                overallScore: data.overallScore,
                status: 'completed',
                engineGearbox: JSON.stringify(data.engineGearbox),
                brakes: JSON.stringify(data.brakes),
                techEquipment: JSON.stringify(data.techEquipment),
                body: JSON.stringify(data.body),
                interior: JSON.stringify(data.interior),
                tires: JSON.stringify(data.tires),
                remarks: JSON.stringify(data.remarks),
                certified: data.certified,
                certifiedPlus: data.certifiedPlus,
                inspectedAt: new Date(),
            },
            update: {
                inspectorId: user.id,
                overallScore: data.overallScore,
                status: 'completed',
                engineGearbox: JSON.stringify(data.engineGearbox),
                brakes: JSON.stringify(data.brakes),
                techEquipment: JSON.stringify(data.techEquipment),
                body: JSON.stringify(data.body),
                interior: JSON.stringify(data.interior),
                tires: JSON.stringify(data.tires),
                remarks: JSON.stringify(data.remarks),
                certified: data.certified,
                certifiedPlus: data.certifiedPlus,
                inspectedAt: new Date(),
            },
        });

        // Update vehicle status to inspected
        await prisma.vehicle.update({
            where: { id: vehicleId },
            data: { status: 'inspected' },
        });

        return NextResponse.json({
            success: true,
            inspection: {
                id: inspection.id,
                overallScore: inspection.overallScore,
                certified: inspection.certified,
            },
            message: 'Inspection completed successfully',
        }, { status: 201 });
    } catch (error) {
        console.error('Submit inspection API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
