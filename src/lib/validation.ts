import { z } from 'zod';

// ============================================
// COMMON VALIDATION SCHEMAS
// ============================================

// Email validation with additional checks
export const emailSchema = z
    .string()
    .email('Invalid email address')
    .min(5, 'Email too short')
    .max(254, 'Email too long')
    .toLowerCase()
    .trim();

// Password with strong requirements
export const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password too long') // bcrypt limit
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// Name validation - prevent XSS
export const nameSchema = z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name too long')
    .regex(/^[a-zA-Z\u0600-\u06FF\s'-]+$/, 'Name contains invalid characters')
    .trim();

// Phone number validation
export const phoneSchema = z
    .string()
    .regex(/^\+?[0-9\s-]{8,20}$/, 'Invalid phone number format')
    .optional();

// VIN validation
export const vinSchema = z
    .string()
    .length(17, 'VIN must be exactly 17 characters')
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/i, 'Invalid VIN format')
    .toUpperCase();

// UUID validation
export const uuidSchema = z
    .string()
    .uuid('Invalid ID format');

// Positive integer
export const positiveIntSchema = z
    .number()
    .int('Must be a whole number')
    .positive('Must be positive');

// Year validation
export const yearSchema = z
    .number()
    .int()
    .min(1900, 'Year too old')
    .max(new Date().getFullYear() + 1, 'Year cannot be in the future');

// Price validation (in smallest currency unit)
export const priceSchema = z
    .number()
    .int('Price must be a whole number')
    .min(0, 'Price cannot be negative')
    .max(1000000000, 'Price exceeds maximum');

// Mileage validation
export const mileageSchema = z
    .number()
    .int('Mileage must be a whole number')
    .min(0, 'Mileage cannot be negative')
    .max(2000000, 'Mileage exceeds maximum');

// ============================================
// AUTH SCHEMAS
// ============================================

export const registerSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    name: nameSchema,
    phone: phoneSchema,
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, 'Password is required'),
});

// ============================================
// VEHICLE SCHEMAS
// ============================================

export const vehicleSchema = z.object({
    make: z.string().min(1, 'Make is required').max(50),
    model: z.string().min(1, 'Model is required').max(100),
    year: yearSchema,
    vin: vinSchema,
    mileage: mileageSchema,
    fuelType: z.enum(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plugin Hybrid']),
    transmission: z.enum(['Automatic', 'Manual']),
    power: z.string().min(1).max(50),
    engineSize: z.string().max(20).optional(),
    color: z.string().min(1, 'Color is required').max(50),
    interiorColor: z.string().max(50).optional(),
    doors: z.number().int().min(2).max(5).default(5),
    seats: z.number().int().min(2).max(9).default(5),
    driveType: z.enum(['FWD', 'RWD', 'AWD']).default('FWD'),
    bodyType: z.string().min(1).max(50),
    regNumber: z.string().max(20).optional(),
    firstRegDate: z.string().datetime().optional(),
    sellerType: z.enum(['private', 'fleet', 'dealer']).default('private'),
    images: z.array(z.string().url()).max(20).optional(),
    equipment: z.array(z.string().max(100)).max(100).optional(),
});

// ============================================
// AUCTION SCHEMAS
// ============================================

export const auctionSchema = z.object({
    vehicleId: uuidSchema,
    startingPrice: priceSchema,
    reservePrice: priceSchema,
    startTime: z.string().datetime(),
    endTime: z.string().datetime(),
    location: z.string().min(1).max(100),
    mediationFee: priceSchema.default(15000),
}).refine(
    (data) => data.reservePrice >= data.startingPrice,
    { message: 'Reserve price must be >= starting price', path: ['reservePrice'] }
).refine(
    (data) => new Date(data.endTime) > new Date(data.startTime),
    { message: 'End time must be after start time', path: ['endTime'] }
);

export const bidSchema = z.object({
    auctionId: uuidSchema,
    amount: priceSchema.refine((val) => val > 0, 'Bid amount must be positive'),
    isMaxBid: z.boolean().default(false),
});

// ============================================
// INSPECTION SCHEMAS
// ============================================

export const inspectionItemSchema = z.object({
    status: z.enum(['pass', 'warning', 'fail', 'not_tested']),
    notes: z.string().max(500).optional(),
    photoUrl: z.string().url().optional(),
});

export const tireMeasurementSchema = z.object({
    position: z.enum(['front_left', 'front_right', 'rear_left', 'rear_right']),
    depth: z.number().min(0).max(12),
    brand: z.string().max(50).optional(),
    size: z.string().max(20).optional(),
});

export const inspectionSchema = z.object({
    vehicleId: uuidSchema,
    overallScore: z.number().int().min(0).max(100),
    categories: z.record(z.string(), inspectionItemSchema),
    tires: z.array(tireMeasurementSchema).length(4),
    remarks: z.array(z.object({
        category: z.string(),
        description: z.string().max(500),
        severity: z.enum(['minor', 'moderate', 'major']),
        photoUrl: z.string().url().optional(),
    })).max(50).optional(),
});

// ============================================
// SANITIZATION HELPERS
// ============================================

/**
 * Sanitize string to prevent XSS - removes HTML tags and scripts
 */
export function sanitizeString(input: string): string {
    return input
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/javascript:/gi, '') // Remove javascript: links
        .replace(/on\w+=/gi, '') // Remove event handlers
        .trim();
}

/**
 * Sanitize object recursively
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'string') {
            result[key] = sanitizeString(value);
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            result[key] = sanitizeObject(value as Record<string, unknown>);
        } else if (Array.isArray(value)) {
            result[key] = value.map((item) =>
                typeof item === 'string' ? sanitizeString(item) : item
            );
        } else {
            result[key] = value;
        }
    }
    return result as T;
}

// ============================================
// RATE LIMITING HELPERS
// ============================================

// Simple in-memory rate limiting (for production, use Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
    key: string,
    maxRequests: number,
    windowMs: number
): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const record = rateLimitMap.get(key);

    if (!record || now > record.resetTime) {
        rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
        return { allowed: true, remaining: maxRequests - 1, resetTime: now + windowMs };
    }

    if (record.count >= maxRequests) {
        return { allowed: false, remaining: 0, resetTime: record.resetTime };
    }

    record.count++;
    return { allowed: true, remaining: maxRequests - record.count, resetTime: record.resetTime };
}

// ============================================
// SECURITY HEADERS
// ============================================

export const securityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
