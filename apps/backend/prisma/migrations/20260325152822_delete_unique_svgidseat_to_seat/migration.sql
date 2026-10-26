/*
  Warnings:

  - A unique constraint covering the columns `[vehicleId,seatIndex]` on the table `Seat` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Seat_vehicleId_seatIndex_svgSeatId_key";

-- CreateIndex
CREATE UNIQUE INDEX "Seat_vehicleId_seatIndex_key" ON "Seat"("vehicleId", "seatIndex");
