/*
  Warnings:

  - You are about to drop the column `maxSize` on the `Bus` table. All the data in the column will be lost.
  - You are about to alter the column `maxWeight` on the `Bus` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.

*/
-- AlterTable
ALTER TABLE "Bus" DROP COLUMN "maxSize",
ADD COLUMN     "maxHeight" INTEGER,
ADD COLUMN     "maxLength" INTEGER,
ADD COLUMN     "maxWidth" INTEGER,
ALTER COLUMN "maxWeight" SET DATA TYPE INTEGER;
