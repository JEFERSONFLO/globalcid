/*
  Warnings:

  - You are about to drop the column `maxHeight` on the `Bus` table. All the data in the column will be lost.
  - You are about to drop the column `maxLength` on the `Bus` table. All the data in the column will be lost.
  - You are about to drop the column `maxWeight` on the `Bus` table. All the data in the column will be lost.
  - You are about to drop the column `maxWidth` on the `Bus` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Bus" DROP COLUMN "maxHeight",
DROP COLUMN "maxLength",
DROP COLUMN "maxWeight",
DROP COLUMN "maxWidth",
ADD COLUMN     "cargoMaxHeight" INTEGER,
ADD COLUMN     "cargoMaxLength" INTEGER,
ADD COLUMN     "cargoMaxWeight" INTEGER,
ADD COLUMN     "cargoMaxWidth" INTEGER,
ADD COLUMN     "packageMaxHeight" INTEGER,
ADD COLUMN     "packageMaxLength" INTEGER,
ADD COLUMN     "packageMaxWeight" INTEGER,
ADD COLUMN     "packageMaxWidth" INTEGER;
