import { prisma } from '../src/lib/db';
import { placeBid } from '../src/lib/auction-service';
import { v4 as uuidv4 } from 'uuid';

async function main() {
    console.log('Starting auction extension test...');

    // 1. Create Seller
    const sellerId = uuidv4();
    const sellerEmail = `seller-${sellerId.substring(0, 8)}@test.com`;
    // We create users without helper fn to avoid importing auth logic that might fail in script
    const seller = await prisma.user.create({
        data: {
            id: sellerId,
            email: sellerEmail,
            passwordHash: 'hash',
            name: 'Test Seller',
            role: 'seller',
        }
    });

    // 2. Create Buyer
    const buyerId = uuidv4();
    const buyerEmail = `buyer-${buyerId.substring(0, 8)}@test.com`;
    const buyer = await prisma.user.create({
        data: {
            id: buyerId,
            email: buyerEmail,
            passwordHash: 'hash',
            name: 'Test Buyer',
            role: 'user',
        }
    });

    // 3. Create Vehicle
    const vehicleId = uuidv4();
    const vin = `TESTVIN${vehicleId.substring(0, 8)}`.toUpperCase();
    await prisma.vehicle.create({
        data: {
            id: vehicleId,
            make: 'Test',
            model: 'Car',
            year: 2023,
            vin: vin,
            mileage: 1000,
            fuelType: 'Petrol',
            transmission: 'Automatic',
            power: '100hp',
            color: 'Red',
            bodyType: 'Sedan',
            sellerId: sellerId,
            status: 'listed'
        }
    });

    // 4. Create Auction ending soon (e.g. 1 minute from now)
    // Threshold is 3.5 minutes. So 1 minute is within threshold.
    const auctionId = uuidv4();
    const initialEndTime = new Date(Date.now() + 60 * 1000); // 1 min from now

    // Ensure startTime is before now
    await prisma.auction.create({
        data: {
            id: auctionId,
            vehicleId: vehicleId,
            startingPrice: 100000,
            reservePrice: 200000,
            startTime: new Date(Date.now() - 60000),
            endTime: initialEndTime,
            status: 'active',
            location: 'Test City',
        }
    });

    console.log(`Auction created. ID: ${auctionId}`);
    console.log(`Initial End Time: ${initialEndTime.toISOString()}`);

    // 5. Place Bid
    // Mock user for service call
    const sessionUser = {
        id: buyer.id,
        email: buyer.email,
        name: buyer.name,
        role: buyer.role as any
    };

    console.log('Placing bid...');
    const result = await placeBid(sessionUser, auctionId, 110000, false);

    if (!result.success) {
        console.error('Bid failed:', result.error);
        // Attempt cleanup
        await cleanup(auctionId, vehicleId, sellerId, buyerId);
        process.exit(1);
    }

    console.log('Bid placed successfully.');

    // 6. Verify Extension
    // New end time should be greater than initial end time
    const updatedAuction = await prisma.auction.findUnique({ where: { id: auctionId } });
    if (!updatedAuction) throw new Error('Auction not found');

    console.log(`Updated End Time: ${updatedAuction.endTime.toISOString()}`);

    if (updatedAuction.endTime.getTime() > initialEndTime.getTime()) {
        console.log('SUCCESS: Auction time extended.');
    } else {
        console.error('FAILURE: Auction time NOT extended.');
    }

    // Cleanup
    await cleanup(auctionId, vehicleId, sellerId, buyerId);
    console.log('Test completed.');
}

async function cleanup(auctionId: string, vehicleId: string, sellerId: string, buyerId: string) {
    try {
        await prisma.auction.delete({ where: { id: auctionId } });
        await prisma.vehicle.delete({ where: { id: vehicleId } });
        await prisma.user.deleteMany({ where: { id: { in: [sellerId, buyerId] } } });
    } catch (e) {
        console.error('Cleanup error:', e);
    }
}

main().catch(console.error);
