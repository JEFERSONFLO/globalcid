import { Module } from "@nestjs/common";
import { TripUseCase } from "src/aplication/use-cases/app/trip/Trip.use-case";
import { PrismaTripRepository } from "src/infrastructure/persistence/prisma/app/trip/Trip.repository";
import { PresenceModule } from "src/presentation/websocket/presence/presence.module";
import { TripController } from "./trip.controller";
import { AdminDashboardModule } from "../../admin/dashboard/admin.dashboard.module";
import { PrismaPaymentRepository } from "src/infrastructure/persistence/prisma/app/trip/Payment.repository";

@Module({
    imports: [
        PresenceModule,
        AdminDashboardModule,
    ],
    controllers: [TripController],
    providers: [
        TripUseCase,
        PrismaTripRepository, PrismaPaymentRepository
    ],
})
export class AppTripModule { }