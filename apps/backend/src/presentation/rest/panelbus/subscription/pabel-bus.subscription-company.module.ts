import { Module } from "@nestjs/common";
import { CompanySubscriptionsController } from "./subscriptions-companies.controller";
import { BusSubscriptionsPanelUseCase } from "src/aplication/use-cases/admin/bussubscriptionspanel/BusSubscriptionsPanel.use-case";
import { PrismaBusSubscriptionsPanelRepository } from "src/infrastructure/persistence/prisma/BusSubscriptionsPanel/BusSubscriptionsPanel.repository";
import { ConfigModule } from "@nestjs/config";

@Module({
    imports:[ConfigModule],
    controllers:[CompanySubscriptionsController],
    providers:[BusSubscriptionsPanelUseCase,PrismaBusSubscriptionsPanelRepository]
})
export class PanelBusSubscriptionCompanyModule{}