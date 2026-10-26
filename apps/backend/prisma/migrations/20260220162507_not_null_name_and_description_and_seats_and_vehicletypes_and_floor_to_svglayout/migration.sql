/*
  Warnings:

  - Made the column `description` on table `SvgLayout` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `SvgLayout` required. This step will fail if there are existing NULL values in that column.
  - Made the column `seats` on table `SvgLayout` required. This step will fail if there are existing NULL values in that column.
  - Made the column `vehicleTypes` on table `SvgLayout` required. This step will fail if there are existing NULL values in that column.
  - Made the column `floor` on table `SvgLayout` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "SvgLayout" ALTER COLUMN "description" SET NOT NULL,
ALTER COLUMN "name" SET NOT NULL,
ALTER COLUMN "seats" SET NOT NULL,
ALTER COLUMN "vehicleTypes" SET NOT NULL,
ALTER COLUMN "floor" SET NOT NULL;
