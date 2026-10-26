/*
  Warnings:

  - The values [CREATE_PROFILE,UPLOAD_FACE_PHOTOS,CREATE_VEHICLE,UPLOAD_VEHICLE_DOCS,UPLOAD_VEHICLE_PHOTOS,SELECT_SEAT_ROUTES,SELECT_ROUTES] on the enum `DriverRegistrationStep` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "DriverRegistrationStep_new" AS ENUM ('CHECK_ALIAS', 'PROFILE', 'FACE_VERIFICATION', 'VEHICLE', 'VEHICLE_DOCUMENTS', 'VEHICLE_GALLERY', 'ROUTES_AND_SEATS', 'COMPLETED');
ALTER TABLE "public"."DriverProfile" ALTER COLUMN "step" DROP DEFAULT;
ALTER TABLE "DriverProfile" ALTER COLUMN "step" TYPE "DriverRegistrationStep_new" USING ("step"::text::"DriverRegistrationStep_new");
ALTER TYPE "DriverRegistrationStep" RENAME TO "DriverRegistrationStep_old";
ALTER TYPE "DriverRegistrationStep_new" RENAME TO "DriverRegistrationStep";
DROP TYPE "public"."DriverRegistrationStep_old";
ALTER TABLE "DriverProfile" ALTER COLUMN "step" SET DEFAULT 'CHECK_ALIAS';
COMMIT;
