-- AlterTable
ALTER TABLE "CompanyTenant" ADD COLUMN     "facturador_interno" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "key_facturador" VARCHAR(255),
ADD COLUMN     "provisorcreate" BOOLEAN NOT NULL DEFAULT false;
