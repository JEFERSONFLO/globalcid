/*
  Warnings:

  - You are about to drop the column `seatCode` on the `BusSeat` table. All the data in the column will be lost.
  - You are about to drop the `BusLayout` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `svgLayoutId` to the `Bus` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "BusLayout" DROP CONSTRAINT "BusLayout_busId_fkey";

-- AlterTable
ALTER TABLE "Bus" ADD COLUMN     "svgLayoutId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "BusSeat" DROP COLUMN "seatCode",
ALTER COLUMN "name" DROP NOT NULL;

-- DropTable
DROP TABLE "BusLayout";

-- AddForeignKey
ALTER TABLE "Bus" ADD CONSTRAINT "Bus_svgLayoutId_fkey" FOREIGN KEY ("svgLayoutId") REFERENCES "SvgLayout"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusSeat" ADD CONSTRAINT "BusSeat_svgSeatId_fkey" FOREIGN KEY ("svgSeatId") REFERENCES "SvgSeat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
