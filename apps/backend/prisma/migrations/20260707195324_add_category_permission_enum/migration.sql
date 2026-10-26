-- CreateEnum
CREATE TYPE "CategoryPermission" AS ENUM ('NONE', 'READ', 'WRITE', 'DELETE');

-- AlterTable
ALTER TABLE "CompanyRolePermission" ADD COLUMN     "category" "CategoryPermission" NOT NULL DEFAULT 'NONE';
