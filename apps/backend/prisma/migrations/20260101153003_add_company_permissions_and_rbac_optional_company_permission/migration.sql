-- DropForeignKey
ALTER TABLE "CompanyPermission" DROP CONSTRAINT "CompanyPermission_companyId_fkey";

-- AlterTable
ALTER TABLE "CompanyPermission" ALTER COLUMN "companyId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "CompanyPermission" ADD CONSTRAINT "CompanyPermission_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "CompanyTenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
