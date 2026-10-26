-- DropForeignKey
ALTER TABLE "AccountSubscription" DROP CONSTRAINT "AccountSubscription_accountId_fkey";

-- AddForeignKey
ALTER TABLE "AccountSubscription" ADD CONSTRAINT "AccountSubscription_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
