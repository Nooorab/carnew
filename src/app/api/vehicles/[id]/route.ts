import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Get single vehicle by ID (for inspectors)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser();

        if (!user || !['inspector', 'admin'].includes(user.role)) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { id } = await params;

        const vehicle = await prisma.vehicle.findUnique({
            where: { id },
            include: {
                seller: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                    },
                },
                inspection: {
                    select: {
                        id: true,
                        status: true,
                        overallScore: true,
                    },
                },
            },
        });

        if (!vehicle) {
            return NextResponse.json(
                { success: false, error: 'Vehicle not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            vehicle: {
                ...vehicle,
                images: JSON.parse(vehicle.images || '[]'),
                equipment: JSON.parse(vehicle.equipment || '[]'),
                serviceHistory: JSON.parse(vehicle.serviceHistory || '[]'),
            },
        });
    } catch (error) {
        console.error('Get vehicle API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
