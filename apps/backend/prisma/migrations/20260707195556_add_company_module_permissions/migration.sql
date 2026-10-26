-- AlterTable
ALTER TABLE "CompanyRolePermission" ADD COLUMN     "companyModuleId" TEXT;

-- CreateTable
CREATE TABLE "CompanyModule" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "CompanyModule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CompanyModule_key_key" ON "CompanyModule"("key");

-- AddForeignKey
ALTER TABLE "CompanyRolePermission" ADD CONSTRAINT "CompanyRolePermission_companyModuleId_fkey" FOREIGN KEY ("companyModuleId") REFERENCES "CompanyModule"("id") ON DELETE SET NULL ON UPDATE CASCADE;
