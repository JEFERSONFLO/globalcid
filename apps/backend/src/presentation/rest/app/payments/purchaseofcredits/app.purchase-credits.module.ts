import { Module } from "@nestjs/common";
import { PurchaseOfCreditsController } from "./payments.controller";
import { PaymentUseCase } from "src/aplication/use-cases/app/Payments/Payment.use-case";
import { PrismaPaymentsRepository } from "src/infrastructure/persistence/prisma/app/payments/payments.repository";
import { AppPaymentMercadoPagoModule } from "../app.payment.mercadopago.module";

@Module({
    imports:[AppPaymentMercadoPagoModule],
    controllers:[PurchaseOfCreditsController],
    providers:[PaymentUseCase,PrismaPaymentsRepository]
})
export class AppPurchaseCreditsModule{}