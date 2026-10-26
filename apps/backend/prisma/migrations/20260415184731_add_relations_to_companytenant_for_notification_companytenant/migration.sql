-- AlterTable
ALTER TABLE "NotificationCompanyTenant" ADD COLUMN     "companyTenantId" TEXT;

-- AddForeignKey
ALTER TABLE "NotificationCompanyTenant" ADD CONSTRAINT "NotificationCompanyTenant_companyTenantId_fkey" FOREIGN KEY ("companyTenantId") REFERENCES "CompanyTenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
