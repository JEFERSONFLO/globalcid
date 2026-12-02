-- Campos aditivos para idempotencia de la reserva independiente.
ALTER TABLE "ReservationBus" ADD COLUMN "requestId" TEXT;

ALTER TABLE "ReservationPayment"
  ADD COLUMN "currency" VARCHAR(3),
  ADD COLUMN "statusDetail" TEXT,
  ADD COLUMN "providerPaymentId" TEXT,
  ADD COLUMN "checkoutUrl" TEXT,
  ADD COLUMN "providerUpdatedAt" TIMESTAMP(3),
  ADD COLUMN "approvedAt" TIMESTAMP(3),
  ADD COLUMN "refundedAt" TIMESTAMP(3),
  ADD COLUMN "cancelledAt" TIMESTAMP(3),
  ADD COLUMN "requiresReconciliation" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "reconciliationReason" TEXT,
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE "PaymentWebhookEvent" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "notificationId" TEXT NOT NULL,
  "resourceId" TEXT,
  "type" TEXT NOT NULL,
  "action" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PROCESSING',
  "error" TEXT,
  "paymentId" TEXT,
  "attempts" INTEGER NOT NULL DEFAULT 1,
  "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processedAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentWebhookEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ReservationBus_passengerId_requestId_key"
  ON "ReservationBus"("passengerId", "requestId");
CREATE INDEX "ReservationBus_status_used_createdAt_idx"
  ON "ReservationBus"("status", "used", "createdAt");
CREATE UNIQUE INDEX "ReservationPayment_providerPaymentId_key"
  ON "ReservationPayment"("providerPaymentId");
CREATE INDEX "ReservationPayment_reservationId_status_idx"
  ON "ReservationPayment"("reservationId", "status");
CREATE UNIQUE INDEX "PaymentWebhookEvent_provider_notificationId_key"
  ON "PaymentWebhookEvent"("provider", "notificationId");
CREATE INDEX "PaymentWebhookEvent_paymentId_idx"
  ON "PaymentWebhookEvent"("paymentId");

-- Solo una preferencia activa del flujo independiente por reserva. Los pagos
-- aprobados quedan fuera para poder registrar, sin ocultarlo, un segundo cobro
-- aprobado que deba ir a conciliacion.
CREATE UNIQUE INDEX "ReservationPayment_independent_active_key"
  ON "ReservationPayment"("reservationId")
  WHERE "method" = 'MERCADO_PAGO_INDEPENDENT'
    AND "status" IN ('creating', 'pending', 'in_process', 'in_mediation', 'authorized');

ALTER TABLE "PaymentWebhookEvent"
  ADD CONSTRAINT "PaymentWebhookEvent_paymentId_fkey"
  FOREIGN KEY ("paymentId") REFERENCES "ReservationPayment"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
