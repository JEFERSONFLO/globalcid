/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `CashRegister` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "CashRegister_code_key" ON "CashRegister"("code");
