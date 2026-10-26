/*
  Warnings:

  - A unique constraint covering the columns `[key]` on the table `CompanyPermission` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "CompanyPermission_key_key" ON "CompanyPermission"("key");
