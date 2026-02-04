-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Auction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "vehicleId" TEXT NOT NULL,
    "startingPrice" INTEGER NOT NULL,
    "reservePrice" INTEGER NOT NULL,
    "currentBid" INTEGER NOT NULL DEFAULT 0,
    "bidCount" INTEGER NOT NULL DEFAULT 0,
    "startTime" DATETIME NOT NULL,
    "endTime" DATETIME NOT NULL,
    "mediationFee" INTEGER NOT NULL DEFAULT 15000,
    "dealershipPrice" INTEGER,
    "statusBadges" TEXT NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "reserveMet" BOOLEAN NOT NULL DEFAULT false,
    "winnerId" TEXT,
    "finalPrice" INTEGER,
    "location" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Auction_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Auction_winnerId_fkey" FOREIGN KEY ("winnerId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Auction" ("bidCount", "createdAt", "currentBid", "endTime", "finalPrice", "id", "location", "mediationFee", "reserveMet", "reservePrice", "startTime", "startingPrice", "status", "updatedAt", "vehicleId", "winnerId") SELECT "bidCount", "createdAt", "currentBid", "endTime", "finalPrice", "id", "location", "mediationFee", "reserveMet", "reservePrice", "startTime", "startingPrice", "status", "updatedAt", "vehicleId", "winnerId" FROM "Auction";
DROP TABLE "Auction";
ALTER TABLE "new_Auction" RENAME TO "Auction";
CREATE UNIQUE INDEX "Auction_vehicleId_key" ON "Auction"("vehicleId");
CREATE INDEX "Auction_status_idx" ON "Auction"("status");
CREATE INDEX "Auction_endTime_idx" ON "Auction"("endTime");
CREATE INDEX "Auction_winnerId_idx" ON "Auction"("winnerId");
CREATE TABLE "new_Vehicle" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "vin" TEXT NOT NULL,
    "mileage" INTEGER NOT NULL,
    "fuelType" TEXT NOT NULL,
    "transmission" TEXT NOT NULL,
    "power" TEXT NOT NULL,
    "engineSize" TEXT,
    "color" TEXT NOT NULL,
    "interiorColor" TEXT,
    "doors" INTEGER NOT NULL DEFAULT 5,
    "seats" INTEGER NOT NULL DEFAULT 5,
    "driveType" TEXT NOT NULL DEFAULT 'FWD',
    "bodyType" TEXT NOT NULL,
    "regNumber" TEXT,
    "firstRegDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "sellerId" TEXT,
    "sellerType" TEXT NOT NULL DEFAULT 'private',
    "images" TEXT NOT NULL DEFAULT '[]',
    "equipment" TEXT NOT NULL DEFAULT '[]',
    "facilities" TEXT NOT NULL DEFAULT '[]',
    "serviceHistory" TEXT NOT NULL DEFAULT '[]',
    "previousOwners" INTEGER NOT NULL DEFAULT 1,
    "batteryHealthPercentage" INTEGER,
    "batteryHealthNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Vehicle_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Vehicle" ("bodyType", "color", "createdAt", "doors", "driveType", "engineSize", "equipment", "firstRegDate", "fuelType", "id", "images", "interiorColor", "make", "mileage", "model", "power", "previousOwners", "regNumber", "seats", "sellerId", "sellerType", "serviceHistory", "status", "transmission", "updatedAt", "vin", "year") SELECT "bodyType", "color", "createdAt", "doors", "driveType", "engineSize", "equipment", "firstRegDate", "fuelType", "id", "images", "interiorColor", "make", "mileage", "model", "power", "previousOwners", "regNumber", "seats", "sellerId", "sellerType", "serviceHistory", "status", "transmission", "updatedAt", "vin", "year" FROM "Vehicle";
DROP TABLE "Vehicle";
ALTER TABLE "new_Vehicle" RENAME TO "Vehicle";
CREATE UNIQUE INDEX "Vehicle_vin_key" ON "Vehicle"("vin");
CREATE INDEX "Vehicle_vin_idx" ON "Vehicle"("vin");
CREATE INDEX "Vehicle_status_idx" ON "Vehicle"("status");
CREATE INDEX "Vehicle_sellerId_idx" ON "Vehicle"("sellerId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
