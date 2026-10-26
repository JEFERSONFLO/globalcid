import { Module } from "@nestjs/common";
import { PaymentsCompanyController } from "./payments.company.controller";
import { PaymentCompanyUseCase } from "src/aplication/use-cases/app/Payments/Payment.Company.use-case";
import { MarketplaceUseCase } from "src/aplication/use-cases/app/Payments/Marketplace/Marketplace.use-case";

@Module({
    controllers:[PaymentsCompanyController],
    providers:[PaymentCompanyUseCase,MarketplaceUseCase]
})
export class AppPaymentCompanyModule{}