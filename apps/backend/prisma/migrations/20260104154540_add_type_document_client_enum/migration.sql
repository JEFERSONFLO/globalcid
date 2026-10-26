/*
  Warnings:

  - The `documentType` column on the `Client` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "DocumentTypeClient" AS ENUM ('DNI', 'RUC', 'PASSPORT', 'CARNET_EXTRANJERIA');

-- AlterTable
ALTER TABLE "Client" DROP COLUMN "documentType",
ADD COLUMN     "documentType" "DocumentTypeClient" NOT NULL DEFAULT 'DNI';

-- CreateIndex
CREATE UNIQUE INDEX "Client_documentType_documentNumber_companyTenantId_key" ON "Client"("documentType", "documentNumber", "companyTenantId");
