/*
  Warnings:

  - A unique constraint covering the columns `[driverId,tripNumber]` on the table `Trip` will be added. If there are existing duplicate values, this will fail.
  - Made the column `tripNumber` on table `Trip` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "Trip_tripNumber_key";

-- AlterTable
ALTER TABLE "Trip" ALTER COLUMN "tripNumber" SET NOT NULL;

-- CreateTable
CREATE TABLE "TripCounter" (
    "driverId" TEXT NOT NULL,
    "lastNumber" INTEGER NOT NULL,

    CONSTRAINT "TripCounter_pkey" PRIMARY KEY ("driverId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Trip_driverId_tripNumber_key" ON "Trip"("driverId", "tripNumber");
