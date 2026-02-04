import { NextRequest, NextResponse } from 'next/server';
import { login } from '@/lib/auth';
import { loginSchema, checkRateLimit } from '@/lib/validation';

export async function POST(request: NextRequest) {
    try {
        // Rate limiting: 10 login attempts per IP per 15 minutes
        const ip = request.headers.get('x-forwarded-for') || 'unknown';
        const rateLimit = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);

        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, error: 'Too many login attempts. Please try again later.' },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': '10',
                        'X-RateLimit-Remaining': '0',
                        'X-RateLimit-Reset': String(rateLimit.resetTime),
                        'Retry-After': String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)),
                    }
                }
            );
        }

        const body = await request.json();

        // Validate input
        const validation = loginSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.issues[0]?.message || 'Validation failed' },
                { status: 400 }
            );
        }

        const { email, password } = validation.data;

        // Login user
        const result = await login(email, password);

        if (!result.success) {
            // Don't reveal if email exists - always return generic message
            return NextResponse.json(
                { success: false, error: 'Invalid email or password' },
                { status: 401 }
            );
        }

        return NextResponse.json({
            success: true,
            user: result.user,
        }, {
            headers: {
                'X-RateLimit-Limit': '10',
                'X-RateLimit-Remaining': String(rateLimit.remaining),
            }
        });
    } catch (error) {
        console.error('Login API error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
