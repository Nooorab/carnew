// In-memory rate limiter with sliding window
// For production, use Redis or a dedicated rate limiting service

interface RateLimitEntry {
    count: number;
    resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
        if (entry.resetTime < now) {
            rateLimitStore.delete(key);
        }
    }
}, 60000); // Clean every minute

export interface RateLimitConfig {
    limit: number;
    windowMs: number;
}

export interface RateLimitResult {
    success: boolean;
    remaining: number;
    resetTime: number;
    retryAfter?: number;
}

/**
 * Check rate limit for a given identifier
 * @param identifier - Unique identifier (IP, userId, or combination)
 * @param config - Rate limit configuration
 * @returns Rate limit result
 */
export function checkRateLimit(
    identifier: string,
    config: RateLimitConfig
): RateLimitResult {
    const now = Date.now();
    const key = identifier;

    const entry = rateLimitStore.get(key);

    // If no entry or entry has expired, create new one
    if (!entry || entry.resetTime < now) {
        rateLimitStore.set(key, {
            count: 1,
            resetTime: now + config.windowMs,
        });

        return {
            success: true,
            remaining: config.limit - 1,
            resetTime: now + config.windowMs,
        };
    }

    // Increment count
    entry.count++;

    // Check if limit exceeded
    if (entry.count > config.limit) {
        return {
            success: false,
            remaining: 0,
            resetTime: entry.resetTime,
            retryAfter: Math.ceil((entry.resetTime - now) / 1000),
        };
    }

    return {
        success: true,
        remaining: config.limit - entry.count,
        resetTime: entry.resetTime,
    };
}

// Predefined rate limit configurations
export const RATE_LIMITS = {
    // Authentication - strict limits
    login: { limit: 10, windowMs: 15 * 60 * 1000 }, // 10 per 15 minutes
    register: { limit: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour

    // Bidding - moderate limits
    bids: { limit: 30, windowMs: 60 * 1000 }, // 30 per minute

    // General API - generous limits
    api: { limit: 100, windowMs: 60 * 1000 }, // 100 per minute

    // Admin operations - generous limits
    admin: { limit: 200, windowMs: 60 * 1000 }, // 200 per minute
};

/**
 * Get client IP from request headers
 */
export function getClientIP(headers: Headers): string {
    return (
        headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        headers.get('x-real-ip') ||
        headers.get('cf-connecting-ip') ||
        'unknown'
    );
}

/**
 * Create a rate limit key combining IP and optional user ID
 */
export function createRateLimitKey(
    endpoint: string,
    ip: string,
    userId?: string
): string {
    return userId ? `${endpoint}:${userId}:${ip}` : `${endpoint}:${ip}`;
}
