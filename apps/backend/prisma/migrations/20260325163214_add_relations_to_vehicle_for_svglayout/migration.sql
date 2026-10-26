-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "svgLayoutId" TEXT;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_svgLayoutId_fkey" FOREIGN KEY ("svgLayoutId") REFERENCES "SvgLayout"("id") ON DELETE SET NULL ON UPDATE CASCADE;
