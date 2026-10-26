-- AlterTable
ALTER TABLE "StaffAccount" ADD COLUMN     "loginVerificationAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "loginVerificationCodeHash" VARCHAR(255),
ADD COLUMN     "loginVerificationExpiresAt" TIMESTAMP(3),
ADD COLUMN     "loginVerificationSentAt" TIMESTAMP(3);
