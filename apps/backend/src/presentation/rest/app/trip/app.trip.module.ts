import { Module } from "@nestjs/common";
import { TripUseCase } from "src/aplication/use-cases/app/trip/Trip.use-case";
import { PrismaTripRepository } from "src/infrastructure/persistence/prisma/app/trip/Trip.repository";
import { PresenceModule } from "src/presentation/websocket/presence/presence.module";
import { TripController } from "./trip.controller";
import { PrismaPaymentRepository } from "src/infrastructure/persistence/prisma/app/trip/Payment.repository";
import { ChatGatewayModule } from "src/presentation/websocket/chat/chat-gateway.module";

@Module({
    imports: [
        PresenceModule,
        ChatGatewayModule,
    ],
    controllers: [TripController],
    providers: [
        TripUseCase,
        PrismaTripRepository, PrismaPaymentRepository
    ],
})
export class AppTripModule { }
