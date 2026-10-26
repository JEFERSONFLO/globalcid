-- AlterTable
ALTER TABLE "ReservationBus" ADD COLUMN     "passengerclientId" TEXT;

-- AddForeignKey
ALTER TABLE "ReservationBus" ADD CONSTRAINT "ReservationBus_passengerclientId_fkey" FOREIGN KEY ("passengerclientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;
