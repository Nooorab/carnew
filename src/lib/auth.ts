import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from './db';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// CONFIGURATION
// ============================================

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'your-secret-key-change-in-production-min-32-chars'
);
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days
const SALT_ROUNDS = 12;

export type UserRole = 'user' | 'seller' | 'inspector' | 'admin';

export interface SessionUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
}

export interface AuthResult {
    success: boolean;
    error?: string;
    user?: SessionUser;
}

// ============================================
// PASSWORD UTILITIES
// ============================================

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

// ============================================
// JWT TOKEN MANAGEMENT
// ============================================

async function createToken(payload: SessionUser): Promise<string> {
    const token = await new SignJWT({ ...payload })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(JWT_SECRET);
    return token;
}

async function verifyToken(token: string): Promise<SessionUser | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        return {
            id: payload.id as string,
            email: payload.email as string,
            name: payload.name as string,
            role: payload.role as UserRole,
        };
    } catch {
        return null;
    }
}

// ============================================
// SESSION MANAGEMENT
// ============================================

export async function createSession(
    user: SessionUser,
    userAgent?: string,
    ipAddress?: string
): Promise<string> {
    const token = await createToken(user);
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

    // Store session in database for server-side validation
    await prisma.session.create({
        data: {
            id: uuidv4(),
            userId: user.id,
            token,
            expiresAt,
            userAgent,
            ipAddress,
        },
    });

    return token;
}

export async function invalidateSession(token: string): Promise<void> {
    await prisma.session.deleteMany({ where: { token } });
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
    await prisma.session.deleteMany({ where: { userId } });
}

// ============================================
// COOKIE MANAGEMENT
// ============================================

export async function setSessionCookie(token: string): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set('session', token, {
        httpOnly: true, // Prevents XSS attacks
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        sameSite: 'lax', // CSRF protection
        path: '/',
        maxAge: SESSION_DURATION / 1000,
    });
}

export async function deleteSessionCookie(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete('session');
}

export async function getSessionCookie(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get('session')?.value;
}

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

export async function register(
    email: string,
    password: string,
    name: string,
    phone?: string
): Promise<AuthResult> {
    try {
        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return { success: false, error: 'Email already registered' };
        }

        // Validate password strength
        if (password.length < 8) {
            return { success: false, error: 'Password must be at least 8 characters' };
        }

        // Hash password and create user
        const passwordHash = await hashPassword(password);
        const user = await prisma.user.create({
            data: {
                id: uuidv4(),
                email,
                passwordHash,
                name,
                phone,
                role: 'user',
            },
        });

        const sessionUser: SessionUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role as UserRole,
        };

        // Create session and set cookie
        const token = await createSession(sessionUser);
        await setSessionCookie(token);

        return { success: true, user: sessionUser };
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, error: 'Registration failed' };
    }
}

export async function login(email: string, password: string): Promise<AuthResult> {
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return { success: false, error: 'Invalid email or password' };
        }

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
            return { success: false, error: 'Invalid email or password' };
        }

        const sessionUser: SessionUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role as UserRole,
        };

        const token = await createSession(sessionUser);
        await setSessionCookie(token);

        return { success: true, user: sessionUser };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Login failed' };
    }
}

export async function logout(): Promise<void> {
    const token = await getSessionCookie();
    if (token) {
        await invalidateSession(token);
        await deleteSessionCookie();
    }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
    const token = await getSessionCookie();
    if (!token) return null;

    // Verify JWT
    const user = await verifyToken(token);
    if (!user) {
        await deleteSessionCookie();
        return null;
    }

    // Verify session exists in database (not revoked)
    const session = await prisma.session.findUnique({ where: { token } });
    if (!session || session.expiresAt < new Date()) {
        await deleteSessionCookie();
        return null;
    }

    return user;
}

// ============================================
// AUTHORIZATION HELPERS
// ============================================

export async function requireAuth(): Promise<SessionUser> {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error('Unauthorized');
    }
    return user;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionUser> {
    const user = await requireAuth();
    if (!allowedRoles.includes(user.role)) {
        throw new Error('Forbidden');
    }
    return user;
}

export function isAdmin(user: SessionUser): boolean {
    return user.role === 'admin';
}

export function isInspector(user: SessionUser): boolean {
    return user.role === 'inspector' || user.role === 'admin';
}

export function isSeller(user: SessionUser): boolean {
    return user.role === 'seller' || user.role === 'admin';
}
