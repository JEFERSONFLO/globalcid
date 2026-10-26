/*
  Warnings:

  - You are about to drop the column `floor` on the `BusSeat` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[busId,svgSeatId]` on the table `BusSeat` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "BusSeat_busId_svgSeatId_floor_key";

-- AlterTable
ALTER TABLE "BusSeat" DROP COLUMN "floor";

-- CreateIndex
CREATE UNIQUE INDEX "BusSeat_busId_svgSeatId_key" ON "BusSeat"("busId", "svgSeatId");
