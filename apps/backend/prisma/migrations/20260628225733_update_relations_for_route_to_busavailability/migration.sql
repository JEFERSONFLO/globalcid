-- DropForeignKey
ALTER TABLE "BusAvailability" DROP CONSTRAINT "BusAvailability_arrivalTerminalId_fkey";

-- DropForeignKey
ALTER TABLE "BusAvailability" DROP CONSTRAINT "BusAvailability_departureTerminalId_fkey";

-- AlterTable
ALTER TABLE "BusAvailability" ADD COLUMN     "routeId" TEXT,
ALTER COLUMN "departureTerminalId" DROP NOT NULL,
ALTER COLUMN "arrivalTerminalId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "BusAvailability" ADD CONSTRAINT "BusAvailability_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusAvailability" ADD CONSTRAINT "BusAvailability_departureTerminalId_fkey" FOREIGN KEY ("departureTerminalId") REFERENCES "Terminal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusAvailability" ADD CONSTRAINT "BusAvailability_arrivalTerminalId_fkey" FOREIGN KEY ("arrivalTerminalId") REFERENCES "Terminal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
