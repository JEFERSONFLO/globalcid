/*
  Warnings:

  - Made the column `name` on table `CashRegister` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "CashRegister" ALTER COLUMN "name" SET NOT NULL;
