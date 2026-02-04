import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { checkRateLimit } from '@/lib/validation';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const userUpdateSchema = z.object({
    name: z.string().min(1).optional(),
    phone: z.string().optional(),
    role: z.enum(['user', 'seller', 'inspector', 'admin']).optional(),
    verified: z.boolean().optional(),
});

// Get all users (admin only)
export async function GET(request: NextRequest) {
    try {
        const currentUser = await requireRole(['admin']);

        // Rate limit: 60 request/min
        const rateLimit = checkRateLimit(`admin:users:list:${currentUser.id}`, 60, 60 * 1000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
            );
        }

        const { searchParams } = new URL(request.url);
        const role = searchParams.get('role');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');

        const where: Record<string, unknown> = {};
        if (role && role !== 'all') where.role = role;

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    phone: true,
                    role: true,
                    verified: true,
                    createdAt: true,
                    _count: {
                        select: {
                            bids: true,
                            vehicles: true,
                            wonAuctions: true,
                        },
                    },
                },
            }),
            prisma.user.count({ where }),
        ]);

        return NextResponse.json({
            success: true,
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: 'Admin access required' },
                { status: 403 }
            );
        }
        console.error('Get users API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Create new user (admin only)
export async function POST(request: NextRequest) {
    try {
        await requireRole(['admin']);

        const body = await request.json();
        const { email, password, name, phone, role } = body;

        if (!email || !password || !name) {
            return NextResponse.json(
                { success: false, error: 'Email, password, and name are required' },
                { status: 400 }
            );
        }

        // Check if email exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { success: false, error: 'Email already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
                name,
                phone,
                role: role || 'user',
                verified: true, // Admin-created users are auto-verified
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
            },
        });

        return NextResponse.json({ success: true, user }, { status: 201 });
    } catch (error) {
        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: 'Admin access required' },
                { status: 403 }
            );
        }
        console.error('Create user API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Update user (admin only)
export async function PATCH(request: NextRequest) {
    try {
        await requireRole(['admin']);

        const body = await request.json();
        const { userId, ...updateData } = body;

        if (!userId) {
            return NextResponse.json(
                { success: false, error: 'User ID is required' },
                { status: 400 }
            );
        }

        const validation = userUpdateSchema.safeParse(updateData);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const user = await prisma.user.update({
            where: { id: userId },
            data: validation.data,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                verified: true,
            },
        });

        return NextResponse.json({ success: true, user });
    } catch (error) {
        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: 'Admin access required' },
                { status: 403 }
            );
        }
        console.error('Update user API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Delete user (admin only)
export async function DELETE(request: NextRequest) {
    try {
        await requireRole(['admin']);

        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json(
                { success: false, error: 'User ID is required' },
                { status: 400 }
            );
        }

        await prisma.user.delete({
            where: { id: userId },
        });

        return NextResponse.json({
            success: true,
            message: 'User deleted successfully',
        });
    } catch (error) {
        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json(
                { success: false, error: 'Admin access required' },
                { status: 403 }
            );
        }
        console.error('Delete user API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
