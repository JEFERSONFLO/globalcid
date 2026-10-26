/*
  Warnings:

  - A unique constraint covering the columns `[vehicleId,seatIndex,svgSeatId]` on the table `Seat` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Seat_vehicleId_seatIndex_key";

-- AlterTable
ALTER TABLE "Seat" ADD COLUMN     "svgSeatId" TEXT,
ALTER COLUMN "position" DROP NOT NULL,
ALTER COLUMN "seatIndex" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Seat_vehicleId_seatIndex_svgSeatId_key" ON "Seat"("vehicleId", "seatIndex", "svgSeatId");

-- AddForeignKey
ALTER TABLE "Seat" ADD CONSTRAINT "Seat_svgSeatId_fkey" FOREIGN KEY ("svgSeatId") REFERENCES "SvgSeat"("id") ON DELETE SET NULL ON UPDATE CASCADE;
