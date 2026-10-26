/*
  Warnings:

  - You are about to drop the column `category` on the `CompanyRolePermission` table. All the data in the column will be lost.
  - You are about to drop the column `companyModuleId` on the `CompanyRolePermission` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "CompanyRolePermission" DROP CONSTRAINT "CompanyRolePermission_companyModuleId_fkey";

-- AlterTable
ALTER TABLE "CompanyPermission" ADD COLUMN     "category" "CategoryPermission" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "companyModuleId" TEXT;

-- AlterTable
ALTER TABLE "CompanyRolePermission" DROP COLUMN "category",
DROP COLUMN "companyModuleId";

-- AddForeignKey
ALTER TABLE "CompanyPermission" ADD CONSTRAINT "CompanyPermission_companyModuleId_fkey" FOREIGN KEY ("companyModuleId") REFERENCES "CompanyModule"("id") ON DELETE SET NULL ON UPDATE CASCADE;
