/*
  Warnings:

  - The values [PROFILE,ROUTES_AND_SEATS] on the enum `DriverRegistrationStep` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "DriverRegistrationStep_new" AS ENUM ('SELECT_SEAT_VEHICLE', 'FACE_VERIFICATION', 'VEHICLE', 'VEHICLE_DOCUMENTS', 'VEHICLE_GALLERY', 'ROUTES_VEHICLE', 'COMPLETED');
ALTER TABLE "public"."DriverProfile" ALTER COLUMN "step" DROP DEFAULT;
ALTER TABLE "DriverProfile" ALTER COLUMN "step" TYPE "DriverRegistrationStep_new" USING ("step"::text::"DriverRegistrationStep_new");
ALTER TYPE "DriverRegistrationStep" RENAME TO "DriverRegistrationStep_old";
ALTER TYPE "DriverRegistrationStep_new" RENAME TO "DriverRegistrationStep";
DROP TYPE "public"."DriverRegistrationStep_old";
ALTER TABLE "DriverProfile" ALTER COLUMN "step" SET DEFAULT 'FACE_VERIFICATION';
COMMIT;
