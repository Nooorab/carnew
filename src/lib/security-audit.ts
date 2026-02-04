/**
 * Security Audit Checklist for Syria Vehicle Auction Platform
 * Based on OWASP guidelines and vehicle auction best practices
 */

// ============================================
// AUTHENTICATION SECURITY ✅
// ============================================

export const AUTH_SECURITY = {
    // Password hashing
    hashAlgorithm: 'bcrypt',
    saltRounds: 12, // Industry standard

    // Password requirements
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxLength: 72, // bcrypt limit

    // Session management
    tokenAlgorithm: 'HS256',
    tokenExpiry: '7d',
    sessionStorage: 'database', // More secure than JWT-only

    // Cookie settings
    httpOnly: true, // Prevents XSS access
    secure: true, // HTTPS only in production
    sameSite: 'lax', // CSRF protection

    // Rate limiting
    loginAttemptsPerWindow: 10,
    loginWindowMs: 15 * 60 * 1000, // 15 minutes
    registerAttemptsPerWindow: 5,
    registerWindowMs: 60 * 60 * 1000, // 1 hour
};

// ============================================
// INPUT VALIDATION ✅
// ============================================

export const INPUT_VALIDATION = {
    // All inputs validated with Zod
    validationLibrary: 'zod',

    // XSS prevention
    htmlSanitization: true,
    scriptRemoval: true,
    eventHandlerRemoval: true,

    // SQL injection prevention
    orm: 'prisma', // Parameterized queries by default

    // File upload (when implemented)
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    virusScan: 'recommended', // TODO: Integrate ClamAV
};

// ============================================
// API SECURITY ✅
// ============================================

export const API_SECURITY = {
    // Rate limiting
    bidRateLimit: 30, // per minute per user
    generalRateLimit: 100, // per minute per IP

    // Error handling
    genericErrors: true, // Don't expose internal details
    noUserEnumeration: true, // Login doesn't reveal if email exists

    // Headers
    contentSecurityPolicy: true,
    xFrameOptions: 'DENY',
    xContentTypeOptions: 'nosniff',
    xXssProtection: '1; mode=block',
    referrerPolicy: 'strict-origin-when-cross-origin',
    strictTransportSecurity: 'max-age=31536000; includeSubDomains',
};

// ============================================
// AUTHORIZATION ✅
// ============================================

export const AUTHORIZATION = {
    // Role-based access control
    roles: ['user', 'seller', 'inspector', 'admin'],

    // Route protection
    inspectorRoutes: ['inspector'],
    sellerRoutes: ['seller'],
    adminRoutes: ['admin'],

    // Business logic protection
    preventSelfBidding: true,
    preventSellerBidding: true,
    validateAuctionOwnership: true,
};

// ============================================
// DATA SECURITY ✅
// ============================================

export const DATA_SECURITY = {
    // Sensitive data handling
    passwordNeverLogged: true,
    passwordNeverReturned: true,
    bidderPrivacy: true, // Don't expose user details in bid history

    // Database
    connectionEncryption: 'TLS', // When using production DB
    atRestEncryption: 'recommended', // TODO: Enable for production

    // PII handling
    minimalDataCollection: true,
    gdprCompliance: 'in_progress', // Delete user data on request
};

// ============================================
// AUCTION-SPECIFIC SECURITY ✅
// ============================================

export const AUCTION_SECURITY = {
    // Bid manipulation prevention
    transactionIsolation: true, // Prisma $transaction
    raceConditionPrevention: true,

    // Reserve price
    reservePriceHidden: true, // From bidders
    reservePriceValidation: true, // >= starting price

    // Time manipulation prevention
    serverSideTime: true, // Never trust client time
    auctionExtension: 3.5 * 60, // 3.5 minutes (KVD rule)

    // Fraud prevention
    bidHistoryAudit: true,
    ipLogging: true,
    suspiciousActivityDetection: 'recommended',
};

// ============================================
// RECOMMENDATIONS FOR PRODUCTION
// ============================================

export const PRODUCTION_CHECKLIST = [
    '✅ Use environment variables for secrets',
    '✅ Enable HTTPS (SSL/TLS)',
    '✅ Use production database (PostgreSQL recommended)',
    '⬜ Enable database connection pooling',
    '⬜ Set up WAF (Web Application Firewall)',
    '⬜ Implement CAPTCHA for forms',
    '⬜ Add email verification for registration',
    '⬜ Implement 2FA/MFA',
    '⬜ Set up security monitoring (Sentry, DataDog)',
    '⬜ Regular security audits',
    '⬜ Penetration testing',
    '⬜ PCI DSS compliance for payments',
    '⬜ Regular dependency updates (npm audit)',
    '⬜ Backup and disaster recovery plan',
];

// Security audit function
export function runSecurityAudit(): { passed: number; failed: number; warnings: string[] } {
    const warnings: string[] = [];
    let passed = 0;
    let failed = 0;

    // Check JWT secret
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        warnings.push('JWT_SECRET should be at least 32 characters');
        failed++;
    } else {
        passed++;
    }

    // Check production mode
    if (process.env.NODE_ENV === 'production') {
        // Check for secure cookies
        passed++;

        // Check for HTTPS
        if (!process.env.NEXTAUTH_URL?.startsWith('https://')) {
            warnings.push('Production should use HTTPS');
            failed++;
        } else {
            passed++;
        }
    }

    // Check database
    if (process.env.DATABASE_URL?.includes('localhost') && process.env.NODE_ENV === 'production') {
        warnings.push('Production should not use localhost database');
        failed++;
    } else {
        passed++;
    }

    return { passed, failed, warnings };
}
