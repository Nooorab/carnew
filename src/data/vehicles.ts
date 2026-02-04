export interface Vehicle {
    id: string;
    registrationNumber: string;
    make: string;
    model: string;
    variant: string;
    year: number;
    mileage: number;
    fuelType: 'petrol' | 'diesel' | 'hybrid' | 'electric';
    transmission: 'automatic' | 'manual';
    bodyType: 'sedan' | 'suv' | 'hatchback' | 'coupe' | 'wagon' | 'pickup' | 'van';
    engineCapacity: string;
    power: string;
    color: string;
    seats: number;
    doors: number;
    vin: string;
    images: string[];
    conditionGrade: 'excellent' | 'good' | 'fair' | 'poor';
    inspection: InspectionReport;
    equipment: string[];
    description: string;
    listingType: 'auction' | 'fixed_price';
    status: 'active' | 'sold' | 'pending';
}

export interface InspectionReport {
    overallGrade: 'excellent' | 'good' | 'fair' | 'poor';
    engineGrade: 'excellent' | 'good' | 'fair' | 'poor';
    brakesGrade: 'excellent' | 'good' | 'fair' | 'poor';
    technologyGrade: 'excellent' | 'good' | 'fair' | 'poor';
    bodyGrade: 'excellent' | 'good' | 'fair' | 'poor';
    interiorGrade: 'excellent' | 'good' | 'fair' | 'poor';
    tires: {
        frontLeft: number;
        frontRight: number;
        rearLeft: number;
        rearRight: number;
    };
    remarks: InspectionRemark[];
    inspectionDate: string;
    inspectorName: string;
}

export interface InspectionRemark {
    category: string;
    description: string;
    severity: 'minor' | 'moderate' | 'significant';
    photoUrl?: string;
}

export interface Auction {
    id: string;
    vehicleId: string;
    startingPrice: number;
    reservePrice: number | null;
    currentBid: number;
    bidCount: number;
    startTime: string;
    endTime: string;
    status: 'active' | 'ended' | 'cancelled';
    reserveMet: boolean;
    bids: Bid[];
}

export interface Bid {
    id: string;
    auctionId: string;
    bidderId: string;
    bidderName: string;
    amount: number;
    timestamp: string;
    bidType: 'leading' | 'maximum';
}

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    nationalId?: string;
    accountType: 'individual' | 'business';
    role: 'buyer' | 'seller' | 'inspector' | 'manager' | 'admin';
    verified: boolean;
    createdAt: string;
}

// Mock Vehicles Data
export const vehicles: Vehicle[] = [
    {
        id: 'v1',
        registrationNumber: 'دمشق 123456',
        make: 'Toyota',
        model: 'Camry',
        variant: 'LE',
        year: 2021,
        mileage: 45000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'sedan',
        engineCapacity: '2.5L',
        power: '203 HP',
        color: 'Pearl White',
        seats: 5,
        doors: 4,
        vin: 'JTDB4EFE1M3012345',
        images: [
            'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
            'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800',
            'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
        ],
        conditionGrade: 'excellent',
        inspection: {
            overallGrade: 'excellent',
            engineGrade: 'excellent',
            brakesGrade: 'excellent',
            technologyGrade: 'excellent',
            bodyGrade: 'good',
            interiorGrade: 'excellent',
            tires: { frontLeft: 7, frontRight: 7, rearLeft: 6, rearRight: 6 },
            remarks: [],
            inspectionDate: '2024-12-20',
            inspectorName: 'Ahmad Khalil',
        },
        equipment: ['Navigation', 'Leather Seats', 'Sunroof', 'Apple CarPlay', 'Blind Spot Monitor'],
        description: 'Well-maintained Toyota Camry with full service history. Single owner, non-smoker.',
        listingType: 'auction',
        status: 'active',
    },
    {
        id: 'v2',
        registrationNumber: 'حلب 789012',
        make: 'Mercedes-Benz',
        model: 'E-Class',
        variant: 'E300',
        year: 2020,
        mileage: 62000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'sedan',
        engineCapacity: '2.0L Turbo',
        power: '255 HP',
        color: 'Obsidian Black',
        seats: 5,
        doors: 4,
        vin: 'WDDZF4KB5LA654321',
        images: [
            'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
            'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800',
        ],
        conditionGrade: 'good',
        inspection: {
            overallGrade: 'good',
            engineGrade: 'excellent',
            brakesGrade: 'good',
            technologyGrade: 'excellent',
            bodyGrade: 'good',
            interiorGrade: 'good',
            tires: { frontLeft: 5, frontRight: 5, rearLeft: 4, rearRight: 4 },
            remarks: [
                { category: 'Body', description: 'Minor scratch on rear bumper', severity: 'minor' },
            ],
            inspectionDate: '2024-12-18',
            inspectorName: 'Omar Hassan',
        },
        equipment: ['MBUX', 'Burmester Sound', 'Panoramic Roof', 'Wireless Charging', 'Adaptive Cruise'],
        description: 'Luxury Mercedes E300 with premium package. Excellent condition overall.',
        listingType: 'auction',
        status: 'active',
    },
    {
        id: 'v3',
        registrationNumber: 'حمص 345678',
        make: 'BMW',
        model: 'X5',
        variant: 'xDrive40i',
        year: 2022,
        mileage: 28000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'suv',
        engineCapacity: '3.0L Turbo',
        power: '335 HP',
        color: 'Alpine White',
        seats: 7,
        doors: 5,
        vin: '5UXCR6C56N9B12345',
        images: [
            'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
            'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800',
        ],
        conditionGrade: 'excellent',
        inspection: {
            overallGrade: 'excellent',
            engineGrade: 'excellent',
            brakesGrade: 'excellent',
            technologyGrade: 'excellent',
            bodyGrade: 'excellent',
            interiorGrade: 'excellent',
            tires: { frontLeft: 8, frontRight: 8, rearLeft: 7, rearRight: 7 },
            remarks: [],
            inspectionDate: '2024-12-22',
            inspectorName: 'Khaled Mansour',
        },
        equipment: ['M Sport Package', 'Harman Kardon', 'Gesture Control', 'Head-Up Display', 'Parking Assistant'],
        description: 'Nearly new BMW X5 with all options. Factory warranty remaining.',
        listingType: 'auction',
        status: 'active',
    },
    {
        id: 'v4',
        registrationNumber: 'اللاذقية 901234',
        make: 'Honda',
        model: 'Civic',
        variant: 'Sport',
        year: 2023,
        mileage: 12000,
        fuelType: 'petrol',
        transmission: 'manual',
        bodyType: 'sedan',
        engineCapacity: '2.0L',
        power: '158 HP',
        color: 'Sonic Gray',
        seats: 5,
        doors: 4,
        vin: '2HGFE1F77PH123456',
        images: [
            'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
        ],
        conditionGrade: 'excellent',
        inspection: {
            overallGrade: 'excellent',
            engineGrade: 'excellent',
            brakesGrade: 'excellent',
            technologyGrade: 'excellent',
            bodyGrade: 'excellent',
            interiorGrade: 'excellent',
            tires: { frontLeft: 8, frontRight: 8, rearLeft: 8, rearRight: 8 },
            remarks: [],
            inspectionDate: '2024-12-23',
            inspectorName: 'Ahmad Khalil',
        },
        equipment: ['Honda Sensing', 'Apple CarPlay', 'Android Auto', 'Sport Mode', 'Lane Keep Assist'],
        description: 'Like-new Honda Civic Sport with manual transmission. Perfect for enthusiasts.',
        listingType: 'fixed_price',
        status: 'active',
    },
    {
        id: 'v5',
        registrationNumber: 'طرطوس 567890',
        make: 'Kia',
        model: 'Sportage',
        variant: 'GT-Line',
        year: 2022,
        mileage: 35000,
        fuelType: 'hybrid',
        transmission: 'automatic',
        bodyType: 'suv',
        engineCapacity: '1.6L Turbo Hybrid',
        power: '227 HP',
        color: 'Jungle Green',
        seats: 5,
        doors: 5,
        vin: 'KNDPM3AC5N7123456',
        images: [
            'https://images.unsplash.com/photo-1606220838315-056192d5e927?w=800',
        ],
        conditionGrade: 'good',
        inspection: {
            overallGrade: 'good',
            engineGrade: 'excellent',
            brakesGrade: 'good',
            technologyGrade: 'excellent',
            bodyGrade: 'good',
            interiorGrade: 'good',
            tires: { frontLeft: 5, frontRight: 5, rearLeft: 5, rearRight: 5 },
            remarks: [
                { category: 'Interior', description: 'Light wear on driver seat', severity: 'minor' },
            ],
            inspectionDate: '2024-12-19',
            inspectorName: 'Omar Hassan',
        },
        equipment: ['Hybrid System', 'Panoramic Display', 'Bose Sound', 'Remote Start', 'Heated Seats'],
        description: 'Fuel-efficient Kia Sportage Hybrid with excellent technology package.',
        listingType: 'auction',
        status: 'active',
    },
    {
        id: 'v6',
        registrationNumber: 'دير الزور 234567',
        make: 'Ford',
        model: 'F-150',
        variant: 'Lariat',
        year: 2021,
        mileage: 55000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'pickup',
        engineCapacity: '3.5L EcoBoost',
        power: '400 HP',
        color: 'Velocity Blue',
        seats: 5,
        doors: 4,
        vin: '1FTEW1EP0MFA12345',
        images: [
            'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800',
        ],
        conditionGrade: 'good',
        inspection: {
            overallGrade: 'good',
            engineGrade: 'excellent',
            brakesGrade: 'good',
            technologyGrade: 'good',
            bodyGrade: 'fair',
            interiorGrade: 'good',
            tires: { frontLeft: 4, frontRight: 4, rearLeft: 4, rearRight: 4 },
            remarks: [
                { category: 'Body', description: 'Stone chips on hood', severity: 'minor' },
                { category: 'Bed', description: 'Normal wear from use', severity: 'minor' },
            ],
            inspectionDate: '2024-12-17',
            inspectorName: 'Khaled Mansour',
        },
        equipment: ['FordPass Connect', 'Pro Trailer Backup', 'Sync 4', 'B&O Sound', 'Max Tow Package'],
        description: 'Powerful F-150 Lariat with towing package. Great for work and adventure.',
        listingType: 'auction',
        status: 'active',
    },
];

// Create auction end times dynamically
function createEndTime(hoursFromNow: number): string {
    const date = new Date();
    date.setHours(date.getHours() + hoursFromNow);
    return date.toISOString();
}

function createStartTime(daysAgo: number): string {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString();
}

// Mock Auctions Data
export const auctions: Auction[] = [
    {
        id: 'a1',
        vehicleId: 'v1',
        startingPrice: 15000000,
        reservePrice: 18000000,
        currentBid: 17500000,
        bidCount: 12,
        startTime: createStartTime(5),
        endTime: createEndTime(2),
        status: 'active',
        reserveMet: false,
        bids: [
            { id: 'b1', auctionId: 'a1', bidderId: 'u1', bidderName: 'م***ب', amount: 17500000, timestamp: new Date(Date.now() - 3600000).toISOString(), bidType: 'leading' },
            { id: 'b2', auctionId: 'a1', bidderId: 'u2', bidderName: 'أ***س', amount: 17000000, timestamp: new Date(Date.now() - 7200000).toISOString(), bidType: 'leading' },
        ],
    },
    {
        id: 'a2',
        vehicleId: 'v2',
        startingPrice: 35000000,
        reservePrice: 40000000,
        currentBid: 42000000,
        bidCount: 18,
        startTime: createStartTime(6),
        endTime: createEndTime(0.5),
        status: 'active',
        reserveMet: true,
        bids: [
            { id: 'b3', auctionId: 'a2', bidderId: 'u3', bidderName: 'ع***ر', amount: 42000000, timestamp: new Date(Date.now() - 1800000).toISOString(), bidType: 'leading' },
            { id: 'b4', auctionId: 'a2', bidderId: 'u1', bidderName: 'م***ب', amount: 41000000, timestamp: new Date(Date.now() - 3600000).toISOString(), bidType: 'maximum' },
        ],
    },
    {
        id: 'a3',
        vehicleId: 'v3',
        startingPrice: 55000000,
        reservePrice: 60000000,
        currentBid: 58000000,
        bidCount: 8,
        startTime: createStartTime(3),
        endTime: createEndTime(24),
        status: 'active',
        reserveMet: false,
        bids: [
            { id: 'b5', auctionId: 'a3', bidderId: 'u4', bidderName: 'س***م', amount: 58000000, timestamp: new Date(Date.now() - 14400000).toISOString(), bidType: 'leading' },
        ],
    },
    {
        id: 'a4',
        vehicleId: 'v5',
        startingPrice: 22000000,
        reservePrice: 25000000,
        currentBid: 26500000,
        bidCount: 15,
        startTime: createStartTime(4),
        endTime: createEndTime(6),
        status: 'active',
        reserveMet: true,
        bids: [
            { id: 'b6', auctionId: 'a4', bidderId: 'u2', bidderName: 'أ***س', amount: 26500000, timestamp: new Date(Date.now() - 5400000).toISOString(), bidType: 'leading' },
        ],
    },
    {
        id: 'a5',
        vehicleId: 'v6',
        startingPrice: 28000000,
        reservePrice: null,
        currentBid: 32000000,
        bidCount: 22,
        startTime: createStartTime(6),
        endTime: createEndTime(12),
        status: 'active',
        reserveMet: true,
        bids: [
            { id: 'b7', auctionId: 'a5', bidderId: 'u5', bidderName: 'ف***د', amount: 32000000, timestamp: new Date(Date.now() - 7200000).toISOString(), bidType: 'leading' },
        ],
    },
];

// Fixed price listings
export const fixedPriceListings = [
    {
        vehicleId: 'v4',
        price: 18500000,
        negotiable: true,
    },
];

// Stats for homepage
export const platformStats = {
    vehiclesSold: 5847,
    activeAuctions: 156,
    happyCustomers: 4932,
    inspectionPoints: 170,
};

// Vehicle categories
export const categories = [
    { id: 'cars', nameAr: 'سيارات', nameEn: 'Cars', icon: 'car', count: 89 },
    { id: 'suv', nameAr: 'دفع رباعي', nameEn: 'SUVs', icon: 'truck', count: 45 },
    { id: 'trucks', nameAr: 'شاحنات', nameEn: 'Trucks', icon: 'truck', count: 23 },
    { id: 'commercial', nameAr: 'تجارية', nameEn: 'Commercial', icon: 'building', count: 12 },
];

// Helper to get vehicle with auction
export function getVehicleWithAuction(vehicleId: string) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    const auction = auctions.find(a => a.vehicleId === vehicleId);
    return { vehicle, auction };
}

// Helper to get all active auctions with vehicles
export function getActiveAuctionsWithVehicles() {
    return auctions
        .filter(a => a.status === 'active')
        .map(auction => ({
            auction,
            vehicle: vehicles.find(v => v.id === auction.vehicleId)!,
        }))
        .filter(item => item.vehicle);
}
