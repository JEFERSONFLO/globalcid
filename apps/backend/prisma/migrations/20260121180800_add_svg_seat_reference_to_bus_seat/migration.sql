/*
  Warnings:

  - You are about to drop the column `column` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the column `meta` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the column `positionIndex` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the column `row` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the column `seatCode` on the `BusSeat` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[busId,svgSeatId,floor]` on the table `BusSeat` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `svgSeatId` to the `BusSeat` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "BusSeat_busId_seatCode_key";

-- AlterTable
ALTER TABLE "BusSeat" DROP COLUMN "column",
DROP COLUMN "meta",
DROP COLUMN "name",
DROP COLUMN "position",
DROP COLUMN "positionIndex",
DROP COLUMN "row",
DROP COLUMN "seatCode",
ADD COLUMN     "svgSeatId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "SvgLayout" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SvgLayout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SvgFloor" (
    "id" TEXT NOT NULL,
    "layoutId" TEXT NOT NULL,
    "floor" INTEGER NOT NULL,
    "svgKey" TEXT NOT NULL,
    "viewBox" TEXT NOT NULL,

    CONSTRAINT "SvgFloor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SvgSeat" (
    "id" TEXT NOT NULL,
    "floorId" TEXT NOT NULL,
    "svgSeatId" TEXT NOT NULL,
    "seatCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isSpecial" BOOLEAN NOT NULL DEFAULT false,
    "meta" JSONB,

    CONSTRAINT "SvgSeat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SvgLayout_key_key" ON "SvgLayout"("key");

-- CreateIndex
CREATE UNIQUE INDEX "SvgFloor_layoutId_floor_key" ON "SvgFloor"("layoutId", "floor");

-- CreateIndex
CREATE UNIQUE INDEX "SvgSeat_floorId_svgSeatId_key" ON "SvgSeat"("floorId", "svgSeatId");

-- CreateIndex
CREATE UNIQUE INDEX "BusSeat_busId_svgSeatId_floor_key" ON "BusSeat"("busId", "svgSeatId", "floor");

-- AddForeignKey
ALTER TABLE "SvgFloor" ADD CONSTRAINT "SvgFloor_layoutId_fkey" FOREIGN KEY ("layoutId") REFERENCES "SvgLayout"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SvgSeat" ADD CONSTRAINT "SvgSeat_floorId_fkey" FOREIGN KEY ("floorId") REFERENCES "SvgFloor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
