-- CreateEnum
CREATE TYPE "TerminalStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DELETED');

-- AlterTable
ALTER TABLE "Terminal" ADD COLUMN     "status" "TerminalStatus" NOT NULL DEFAULT 'ACTIVE';
