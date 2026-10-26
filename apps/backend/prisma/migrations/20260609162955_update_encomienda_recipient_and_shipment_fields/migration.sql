/*
  Warnings:

  - You are about to drop the column `descripcion` on the `Encomienda` table. All the data in the column will be lost.
  - You are about to drop the column `dni` on the `Encomienda` table. All the data in the column will be lost.
  - You are about to drop the column `foto` on the `Encomienda` table. All the data in the column will be lost.
  - You are about to drop the column `palabraSecreta` on the `Encomienda` table. All the data in the column will be lost.
  - Added the required column `description` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `height` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `length` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipientAddress` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipientDocument` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipientName` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipientPhone` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalPrice` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weight` to the `Encomienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `width` to the `Encomienda` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Encomienda" DROP COLUMN "descripcion",
DROP COLUMN "dni",
DROP COLUMN "foto",
DROP COLUMN "palabraSecreta",
ADD COLUMN     "description" VARCHAR(255) NOT NULL,
ADD COLUMN     "height" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "length" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "photoUrl" TEXT,
ADD COLUMN     "recipientAddress" VARCHAR(255) NOT NULL,
ADD COLUMN     "recipientDocument" VARCHAR(20) NOT NULL,
ADD COLUMN     "recipientName" VARCHAR(100) NOT NULL,
ADD COLUMN     "recipientPhone" VARCHAR(30) NOT NULL,
ADD COLUMN     "recipientSecretWord" VARCHAR(100),
ADD COLUMN     "totalPrice" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "weight" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "width" DOUBLE PRECISION NOT NULL;
