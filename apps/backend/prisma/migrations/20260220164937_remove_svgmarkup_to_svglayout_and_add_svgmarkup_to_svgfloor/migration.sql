/*
  Warnings:

  - You are about to drop the column `svgMarkup` on the `SvgLayout` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SvgFloor" ADD COLUMN     "svgMarkup" TEXT;

-- AlterTable
ALTER TABLE "SvgLayout" DROP COLUMN "svgMarkup";
