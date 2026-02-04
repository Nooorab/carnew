import { NextRequest, NextResponse } from 'next/server';
import { register } from '@/lib/auth';
import { registerSchema, sanitizeObject, checkRateLimit } from '@/lib/validation';

export async function POST(request: NextRequest) {
    try {
        // Rate limiting: 5 registrations per IP per hour
        const ip = request.headers.get('x-forwarded-for') || 'unknown';
        const rateLimit = checkRateLimit(`register:${ip}`, 5, 60 * 60 * 1000);

        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many registration attempts. Please try again later.' },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': '5',
                        'X-RateLimit-Remaining': '0',
                        'X-RateLimit-Reset': String(rateLimit.resetTime),
                        'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)),
                    }
                }
            );
        }

        const body = await request.json();

        // Sanitize inputs
        const sanitizedBody = sanitizeObject(body);

        // Validate input
        const validation = registerSchema.safeParse(sanitizedBody);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const { email, password, name, phone } = validation.data;

        // Register user
        const result = await register(email, password, name, phone);

        if (!result.success) {
            return NextResponse.json(
                { success: false, error: result.error },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            user: result.user,
        }, {
            headers: {
                'X-RateLimit-Limit': '5',
                'X-RateLimit-Remaining': String(rateLimit.remaining),
            }
        });
    } catch (error) {
        console.error('Register API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
