import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Routes that require authentication
const protectedRoutes = [
    '/dashboard',
    '/seller',
];

// Routes that require specific roles
const roleRoutes: Record<string, string[]> = {
    '/admin': ['admin'],
    '/inspector': ['inspector', 'admin'],
};

// Get JWT secret
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production-min-32-chars!!';
    return new TextEncoder().encode(secret);
};

// Verify JWT token
async function verifyToken(token: string): Promise<{ userId: string; role: string } | null> {
    try {
        const { payload } = await jwtVerify(token, getJwtSecret());
        return {
            userId: payload.userId as string,
            role: payload.role as string,
        };
    } catch {
        return null;
    }
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get the response
    const response = NextResponse.next();

    // ===== SECURITY HEADERS =====
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    // Content Security Policy
    const csp = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
        "font-src 'self' fonts.gstatic.com",
        "img-src 'self' data: blob: https://images.unsplash.com https://*.unsplash.com",
        "connect-src 'self' ws: wss:",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ].join('; ');

    response.headers.set('Content-Security-Policy', csp);

    // HSTS in production
    if (process.env.NODE_ENV === 'production') {
        response.headers.set(
            'Strict-Transport-Security',
            'max-age=31536000; includeSubDomains; preload'
        );
    }

    // ===== ROUTE PROTECTION =====

    // Get auth token from cookies
    const token = request.cookies.get('auth-token')?.value;
    let user: { userId: string; role: string } | null = null;

    if (token) {
        user = await verifyToken(token);
    }

    // Check protected routes
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (isProtectedRoute && !user) {
        const loginUrl = new URL('/auth/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Check role-based routes
    for (const [route, allowedRoles] of Object.entries(roleRoutes)) {
        if (pathname.startsWith(route)) {
            if (!user) {
                const loginUrl = new URL('/auth/login', request.url);
                loginUrl.searchParams.set('redirect', pathname);
                return NextResponse.redirect(loginUrl);
            }

            if (!allowedRoles.includes(user.role)) {
                // Redirect to dashboard if wrong role
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }
        }
    }

    // ===== RATE LIMIT HEADERS =====
    if (pathname.startsWith('/api/auth')) {
        response.headers.set('X-RateLimit-Limit', '10');
        response.headers.set('X-RateLimit-Window', '900'); // 15 minutes
    }

    if (pathname.startsWith('/api/bids')) {
        response.headers.set('X-RateLimit-Limit', '30');
        response.headers.set('X-RateLimit-Window', '60'); // 1 minute
    }

    // ===== CORS FOR API =====
    if (pathname.startsWith('/api/')) {
        response.headers.set('Access-Control-Allow-Origin', request.headers.get('origin') || '*');
        response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        response.headers.set('Access-Control-Allow-Credentials', 'true');

        // Handle preflight
        if (request.method === 'OPTIONS') {
            return new NextResponse(null, { status: 204, headers: response.headers });
        }
    }

    return response;
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|public/).*)',
    ],
};
