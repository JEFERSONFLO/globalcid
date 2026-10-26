/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `CompanyTenant` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[ruc]` on the table `CompanyTenant` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[domain]` on the table `CompanyTenant` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CompanyTenant" ADD COLUMN     "domain" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CompanyTenant_name_key" ON "CompanyTenant"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyTenant_ruc_key" ON "CompanyTenant"("ruc");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyTenant_domain_key" ON "CompanyTenant"("domain");
