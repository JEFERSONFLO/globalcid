/*
  Warnings:

  - You are about to drop the column `isSpecial` on the `SvgSeat` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `SvgSeat` table. All the data in the column will be lost.
  - You are about to drop the column `seatCode` on the `SvgSeat` table. All the data in the column will be lost.
  - Added the required column `name` to the `BusSeat` table without a default value. This is not possible if the table is not empty.
  - Added the required column `seatCode` to the `BusSeat` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "BusSeat" ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "seatCode" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "SvgSeat" DROP COLUMN "isSpecial",
DROP COLUMN "name",
DROP COLUMN "seatCode";
