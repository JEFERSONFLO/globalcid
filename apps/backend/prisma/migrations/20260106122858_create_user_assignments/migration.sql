/*
  Warnings:

  - You are about to drop the column `assignmentCashRegister` on the `CompanyUser` table. All the data in the column will be lost.
  - You are about to drop the column `assignmentTerminal` on the `CompanyUser` table. All the data in the column will be lost.
  - You are about to drop the column `cashRegisterId` on the `CompanyUser` table. All the data in the column will be lost.
  - You are about to drop the column `terminalId` on the `CompanyUser` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "CompanyUser" DROP CONSTRAINT "CompanyUser_cashRegisterId_fkey";

-- DropForeignKey
ALTER TABLE "CompanyUser" DROP CONSTRAINT "CompanyUser_terminalId_fkey";

-- AlterTable
ALTER TABLE "CompanyUser" DROP COLUMN "assignmentCashRegister",
DROP COLUMN "assignmentTerminal",
DROP COLUMN "cashRegisterId",
DROP COLUMN "terminalId";

-- CreateTable
CREATE TABLE "UserAssignment" (
    "id" TEXT NOT NULL,
    "companyUserId" TEXT NOT NULL,
    "terminalId" TEXT,
    "cashRegisterId" TEXT,
    "assignedTerminalAt" TIMESTAMP(3),
    "assignedCashRegisterAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserAssignment_companyUserId_idx" ON "UserAssignment"("companyUserId");

-- CreateIndex
CREATE INDEX "UserAssignment_terminalId_idx" ON "UserAssignment"("terminalId");

-- CreateIndex
CREATE INDEX "UserAssignment_cashRegisterId_idx" ON "UserAssignment"("cashRegisterId");

-- AddForeignKey
ALTER TABLE "UserAssignment" ADD CONSTRAINT "UserAssignment_companyUserId_fkey" FOREIGN KEY ("companyUserId") REFERENCES "CompanyUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAssignment" ADD CONSTRAINT "UserAssignment_terminalId_fkey" FOREIGN KEY ("terminalId") REFERENCES "Terminal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAssignment" ADD CONSTRAINT "UserAssignment_cashRegisterId_fkey" FOREIGN KEY ("cashRegisterId") REFERENCES "CashRegister"("id") ON DELETE SET NULL ON UPDATE CASCADE;
