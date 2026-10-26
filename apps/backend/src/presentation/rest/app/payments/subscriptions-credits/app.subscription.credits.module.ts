import { Module } from "@nestjs/common";
import { SubscriptionOfCreditsController } from "./subscription.controller";
import { SubscriptionUseCase } from "src/aplication/use-cases/app/Payments/SubscriptionUseCase";
import { AppPaymentMercadoPagoModule } from "../app.payment.mercadopago.module";
import { PrismaSubscriptionRepository } from "src/infrastructure/persistence/prisma/app/payments/subcripcion.repository";


@Module({
    imports:[AppPaymentMercadoPagoModule],
    controllers:[SubscriptionOfCreditsController],
    providers:[SubscriptionUseCase,PrismaSubscriptionRepository]
})
export class AppSubscriptionCreditsModule{}