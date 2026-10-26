/*
  Warnings:

  - A unique constraint covering the columns `[email,companyTenantId]` on the table `Client` will be added. If there are existing duplicate values, this will fail.
  - Made the column `email` on table `Client` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Client" ALTER COLUMN "email" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Client_email_companyTenantId_key" ON "Client"("email", "companyTenantId");
