import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Clean existing data
    await prisma.notification.deleteMany();
    await prisma.bid.deleteMany();
    await prisma.watchlist.deleteMany();
    await prisma.inspection.deleteMany();
    await prisma.auction.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.fleetMember.deleteMany();
    await prisma.fleetCompany.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();

    console.log('✓ Cleaned existing data');

    // Hash password
    const hashedPassword = await bcrypt.hash('Password123!', 12);

    // Create users
    const admin = await prisma.user.create({
        data: {
            email: 'admin@syauction.com',
            passwordHash: hashedPassword,
            name: 'System Admin',
            phone: '+963 999 000 001',
            role: 'admin',
            verified: true,
        },
    });

    const inspector = await prisma.user.create({
        data: {
            email: 'inspector@syauction.com',
            passwordHash: hashedPassword,
            name: 'Omar Hassan',
            phone: '+963 999 000 002',
            role: 'inspector',
            verified: true,
        },
    });

    const seller = await prisma.user.create({
        data: {
            email: 'seller@syauction.com',
            passwordHash: hashedPassword,
            name: 'Ahmad Motors',
            phone: '+963 999 000 003',
            role: 'seller',
            verified: true,
        },
    });

    const buyer1 = await prisma.user.create({
        data: {
            email: 'buyer1@example.com',
            passwordHash: hashedPassword,
            name: 'Mohammed Ali',
            phone: '+963 999 000 004',
            role: 'user',
            verified: true,
        },
    });

    const buyer2 = await prisma.user.create({
        data: {
            email: 'buyer2@example.com',
            passwordHash: hashedPassword,
            name: 'Sarah Ibrahim',
            phone: '+963 999 000 005',
            role: 'user',
            verified: true,
        },
    });

    console.log('✓ Created 5 users (admin, inspector, seller, 2 buyers)');

    // Create vehicles
    const vehicles = await Promise.all([
        prisma.vehicle.create({
            data: {
                sellerId: seller.id,
                make: 'BMW',
                model: 'X5 xDrive40i',
                year: 2022,
                mileage: 28000,
                vin: 'WBAJB9C51LB123456',
                fuelType: 'Petrol',
                transmission: 'Automatic',
                power: '340 hp',
                engineSize: '3.0L',
                color: 'Alpine White',
                interiorColor: 'Black Leather',
                doors: 5,
                seats: 7,
                driveType: 'AWD',
                bodyType: 'SUV',
                regNumber: 'DMS 1234',
                firstRegDate: new Date('2022-03-15'),
                previousOwners: 1,
                equipment: JSON.stringify([
                    'Panoramic Sunroof',
                    'Heated Seats',
                    'Navigation System',
                    '360° Camera',
                    'Adaptive Cruise Control',
                    'Lane Departure Warning',
                    'Parking Sensors',
                    'Electric Tailgate',
                    'Leather Interior',
                    'Harman Kardon Audio',
                    'Apple CarPlay',
                    'Android Auto',
                ]),
                facilities: JSON.stringify([
                    'GPS Navigation',
                    'Sunroof',
                    'Leather Seats',
                    'Parking Sensors',
                    '360° Camera',
                    'Heated Seats',
                    'Apple CarPlay',
                    'Cruise Control',
                ]),
                serviceHistory: JSON.stringify([
                    { date: '2023-03-15', mileage: 15000, description: 'Regular service' },
                    { date: '2024-03-20', mileage: 28000, description: 'Regular service, brake pads replaced' },
                ]),
                images: JSON.stringify([
                    'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
                    'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800',
                ]),
                status: 'listed',
            },
        }),
        prisma.vehicle.create({
            data: {
                sellerId: seller.id,
                make: 'Mercedes-Benz',
                model: 'C 300',
                year: 2021,
                mileage: 35000,
                vin: 'WDDWF4KB5LR654321',
                fuelType: 'Petrol',
                transmission: 'Automatic',
                power: '258 hp',
                engineSize: '2.0L',
                color: 'Obsidian Black',
                interiorColor: 'Beige Leather',
                doors: 4,
                seats: 5,
                driveType: 'RWD',
                bodyType: 'Sedan',
                regNumber: 'DMS 5678',
                firstRegDate: new Date('2021-06-20'),
                previousOwners: 1,
                equipment: JSON.stringify([
                    'AMG Line',
                    'Sunroof',
                    'LED Headlights',
                    'Navigation',
                    'Leather Seats',
                    'Heated Seats',
                    'Parking Assist',
                    'Bluetooth',
                ]),
                facilities: JSON.stringify([
                    'GPS Navigation',
                    'Sunroof',
                    'Leather Seats',
                    'Parking Sensors',
                    'Heated Seats',
                    'Bluetooth',
                ]),
                serviceHistory: JSON.stringify([
                    { date: '2022-06-20', mileage: 18000, description: 'Full service' },
                    { date: '2023-12-10', mileage: 35000, description: 'Annual service' },
                ]),
                images: JSON.stringify([
                    'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
                ]),
                status: 'listed',
            },
        }),
        prisma.vehicle.create({
            data: {
                sellerId: seller.id,
                make: 'Audi',
                model: 'A4 Avant',
                year: 2023,
                mileage: 12000,
                vin: 'WAUZZZF43NA987654',
                fuelType: 'Diesel',
                transmission: 'Automatic',
                power: '204 hp',
                engineSize: '2.0L',
                color: 'Glacier White',
                interiorColor: 'Black',
                doors: 5,
                seats: 5,
                driveType: 'FWD',
                bodyType: 'Wagon',
                regNumber: 'ALP 9012',
                firstRegDate: new Date('2023-02-10'),
                previousOwners: 1,
                equipment: JSON.stringify([
                    'S-Line',
                    'Virtual Cockpit',
                    'MMI Navigation Plus',
                    'LED Matrix',
                    'Sport Seats',
                    'Rear Camera',
                ]),
                facilities: JSON.stringify([
                    'GPS Navigation',
                    'Parking Sensors',
                    'Rear Camera',
                    'Sport Seats',
                ]),
                serviceHistory: JSON.stringify([
                    { date: '2024-02-10', mileage: 12000, description: 'First service' },
                ]),
                images: JSON.stringify([
                    'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
                ]),
                status: 'listed',
            },
        }),
        prisma.vehicle.create({
            data: {
                sellerId: seller.id,
                make: 'Tesla',
                model: 'Model 3 Long Range',
                year: 2023,
                mileage: 15000,
                vin: '5YJ3E1EA1NF456789',
                fuelType: 'Electric',
                transmission: 'Automatic',
                power: '351 hp',
                engineSize: 'Electric',
                color: 'Midnight Silver',
                interiorColor: 'White',
                doors: 4,
                seats: 5,
                driveType: 'AWD',
                bodyType: 'Sedan',
                regNumber: 'DMS 3333',
                firstRegDate: new Date('2023-04-05'),
                previousOwners: 1,
                equipment: JSON.stringify([
                    'Full Self-Driving',
                    'Premium Interior',
                    'Glass Roof',
                    '15" Touchscreen',
                    'Premium Audio',
                    'Autopilot',
                ]),
                facilities: JSON.stringify([
                    'GPS Navigation',
                    'Sunroof',
                    'Rear Camera',
                    'Autopilot',
                    'Premium Audio',
                ]),
                batteryHealthPercentage: 94,
                batteryHealthNotes: 'Battery shows excellent health. 94% capacity remaining with minimal degradation. Estimated range: 520km.',
                serviceHistory: JSON.stringify([]),
                images: JSON.stringify([
                    'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
                ]),
                status: 'listed',
            },
        }),
        prisma.vehicle.create({
            data: {
                sellerId: seller.id,
                make: 'Volvo',
                model: 'XC90 T8 Recharge',
                year: 2021,
                mileage: 38000,
                vin: 'YV4A22PK5M1111111',
                fuelType: 'Hybrid',
                transmission: 'Automatic',
                power: '455 hp',
                engineSize: '2.0L + Electric',
                color: 'Crystal White',
                interiorColor: 'Blonde Leather',
                doors: 5,
                seats: 7,
                driveType: 'AWD',
                bodyType: 'SUV',
                regNumber: 'LTK 7777',
                firstRegDate: new Date('2021-09-15'),
                previousOwners: 1,
                equipment: JSON.stringify([
                    'Inscription Plus',
                    'Air Suspension',
                    'Bowers & Wilkins',
                    '360° Camera',
                    'Pilot Assist',
                    'Heated Steering',
                    'Ventilated Seats',
                ]),
                facilities: JSON.stringify([
                    'GPS Navigation',
                    '360° Camera',
                    'Heated Seats',
                    'Ventilated Seats',
                    'Premium Audio',
                    'Air Suspension',
                ]),
                batteryHealthPercentage: 88,
                batteryHealthNotes: 'Hybrid battery in good condition. 88% capacity remaining. Electric range: 45km. Regular charging history shows proper battery maintenance.',
                serviceHistory: JSON.stringify([
                    { date: '2022-09-15', mileage: 20000, description: 'Annual service' },
                    { date: '2023-09-15', mileage: 38000, description: 'Annual service' },
                ]),
                images: JSON.stringify([
                    'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800',
                ]),
                status: 'listed',
            },
        }),
    ]);

    console.log('✓ Created 5 vehicles');

    // Create inspections
    for (const vehicle of vehicles) {
        const overallScore = Math.floor(Math.random() * 15) + 80;
        await prisma.inspection.create({
            data: {
                vehicleId: vehicle.id,
                inspectorId: inspector.id,
                overallScore,
                status: 'completed',
                engineGearbox: JSON.stringify({
                    status: 'pass',
                    score: Math.floor(Math.random() * 10) + 85,
                    notes: 'Normal wear for mileage, all systems functioning correctly',
                }),
                brakes: JSON.stringify({
                    status: 'pass',
                    score: Math.floor(Math.random() * 10) + 85,
                    notes: 'Brake pads in good condition',
                }),
                techEquipment: JSON.stringify({
                    status: 'pass',
                    score: Math.floor(Math.random() * 15) + 80,
                    notes: 'All electronic systems functional',
                }),
                body: JSON.stringify({
                    status: vehicle.mileage > 30000 ? 'warning' : 'pass',
                    score: Math.floor(Math.random() * 20) + 75,
                    notes: vehicle.mileage > 30000 ? 'Minor stone chips on hood' : 'Excellent condition',
                }),
                interior: JSON.stringify({
                    status: 'pass',
                    score: Math.floor(Math.random() * 10) + 85,
                    notes: 'Well maintained interior',
                }),
                tires: JSON.stringify([
                    { position: 'front_left', depth: 6, brand: 'Michelin', size: '255/55R19' },
                    { position: 'front_right', depth: 6, brand: 'Michelin', size: '255/55R19' },
                    { position: 'rear_left', depth: 5, brand: 'Michelin', size: '255/55R19' },
                    { position: 'rear_right', depth: 5, brand: 'Michelin', size: '255/55R19' },
                ]),
                remarks: JSON.stringify([]),
                certified: true,
                certifiedPlus: vehicle.mileage < 20000,
                inspectedAt: new Date(),
            },
        });
    }

    console.log('✓ Created inspections for all vehicles');

    // Create auctions
    const now = new Date();
    const auctions = await Promise.all([
        prisma.auction.create({
            data: {
                vehicleId: vehicles[0].id,
                startingPrice: 2000000,
                reservePrice: 2500000,
                currentBid: 2450000,
                bidCount: 12,
                startTime: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
                endTime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
                status: 'active',
                reserveMet: false,
                mediationFee: 15000,
                location: 'Damascus',
                dealershipPrice: 2900000,
                statusBadges: JSON.stringify(['Certified', 'Trending']),
            },
        }),
        prisma.auction.create({
            data: {
                vehicleId: vehicles[1].id,
                startingPrice: 1500000,
                reservePrice: 1800000,
                currentBid: 1850000,
                bidCount: 8,
                startTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
                endTime: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
                status: 'active',
                reserveMet: true,
                mediationFee: 12000,
                location: 'Damascus',
                dealershipPrice: 2100000,
                statusBadges: JSON.stringify(['Ending Soon']),
            },
        }),
        prisma.auction.create({
            data: {
                vehicleId: vehicles[2].id,
                startingPrice: 1800000,
                reservePrice: 2100000,
                currentBid: 2100000,
                bidCount: 15,
                startTime: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
                endTime: new Date(now.getTime() + 4 * 60 * 60 * 1000),
                status: 'active',
                reserveMet: true,
                mediationFee: 14000,
                location: 'Aleppo',
                dealershipPrice: 2500000,
                statusBadges: JSON.stringify(['Ending Soon', 'Certified Plus', 'Low Mileage']),
            },
        }),
        prisma.auction.create({
            data: {
                vehicleId: vehicles[3].id,
                startingPrice: 2800000,
                reservePrice: 3100000,
                currentBid: 3200000,
                bidCount: 22,
                startTime: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
                endTime: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
                status: 'ended',
                reserveMet: true,
                mediationFee: 18000,
                location: 'Damascus',
                dealershipPrice: 3600000,
                statusBadges: JSON.stringify(['Certified']),
            },
        }),
        prisma.auction.create({
            data: {
                vehicleId: vehicles[4].id,
                startingPrice: 2500000,
                reservePrice: 2800000,
                currentBid: 0,
                bidCount: 0,
                startTime: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
                endTime: new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000),
                status: 'scheduled',
                reserveMet: false,
                mediationFee: 16000,
                location: 'Latakia',
                dealershipPrice: 3200000,
                statusBadges: JSON.stringify(['New', 'Certified']),
            },
        }),
    ]);

    console.log('✓ Created 5 auctions');

    // Create sample bids
    const activeAuctions = auctions.filter(a => a.status === 'active');
    for (const auction of activeAuctions) {
        const bidAmounts = [
            auction.startingPrice,
            auction.startingPrice + 50000,
            auction.startingPrice + 100000,
            auction.currentBid - 100000,
            auction.currentBid - 50000,
            auction.currentBid,
        ];

        for (let i = 0; i < bidAmounts.length; i++) {
            await prisma.bid.create({
                data: {
                    auctionId: auction.id,
                    userId: i % 2 === 0 ? buyer1.id : buyer2.id,
                    amount: bidAmounts[i],
                    isAutoBid: i > 3,
                    isWinning: i === bidAmounts.length - 1,
                },
            });
        }
    }

    console.log('✓ Created sample bids');

    // Create watchlist items
    await prisma.watchlist.create({
        data: {
            userId: buyer1.id,
            auctionId: auctions[0].id,
        },
    });

    await prisma.watchlist.create({
        data: {
            userId: buyer1.id,
            auctionId: auctions[2].id,
        },
    });

    console.log('✓ Created watchlist items');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📧 Test accounts (all use password: Password123!):');
    console.log('   Admin: admin@syauction.com');
    console.log('   Inspector: inspector@syauction.com');
    console.log('   Seller: seller@syauction.com');
    console.log('   Buyer 1: buyer1@example.com');
    console.log('   Buyer 2: buyer2@example.com');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
