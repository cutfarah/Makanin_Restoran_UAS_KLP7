/*
  Warnings:

  - A unique constraint covering the columns `[midtransOrderId]` on the table `Payment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[midtransTransactionId]` on the table `Payment` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'MIDTRANS';

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "fraudStatus" TEXT,
ADD COLUMN     "midtransOrderId" TEXT,
ADD COLUMN     "midtransTransactionId" TEXT,
ADD COLUMN     "paymentType" TEXT,
ADD COLUMN     "redirectUrl" TEXT,
ADD COLUMN     "transactionStatus" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Payment_midtransOrderId_key" ON "Payment"("midtransOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_midtransTransactionId_key" ON "Payment"("midtransTransactionId");
