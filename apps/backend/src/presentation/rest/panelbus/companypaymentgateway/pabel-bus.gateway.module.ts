import { Module } from "@nestjs/common";
import { CompanyPaymentGatewayController } from "./company.payment.gateway.controller";
import { CompanyPaymentGatewayUseCase } from "src/aplication/use-cases/panelbus/CompanyPaymentGateway/CompanyPaymentGateway.use-case";
import { PrismaCompanyPaymentGatewayRepository } from "src/infrastructure/persistence/prisma/panelbus/company-payment-gateway/CompanyPaymentGateway.repository";
import { CryptoService } from "src/infrastructure/services/Crypto/crypto.service";

@Module({
    controllers:[CompanyPaymentGatewayController],
    providers:[CompanyPaymentGatewayUseCase,PrismaCompanyPaymentGatewayRepository,CryptoService]
})
export class PanelBusGateWayModule{}