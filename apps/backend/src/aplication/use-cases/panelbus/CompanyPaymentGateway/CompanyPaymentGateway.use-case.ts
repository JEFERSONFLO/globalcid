import { Injectable } from "@nestjs/common";
import { ProviderType }from 'generated/prisma/client';
import { CreateCompanyPaymentGatewayDto } from "src/aplication/dtos/panelbus/company-payment-gateway/company-payment-gateway.dto";
import { PrismaCompanyPaymentGatewayRepository } from "src/infrastructure/persistence/prisma/panelbus/company-payment-gateway/CompanyPaymentGateway.repository";
@Injectable()
export class CompanyPaymentGatewayUseCase {
    constructor(private readonly companyPaymentGatewayRepository: PrismaCompanyPaymentGatewayRepository) { }

    async createGateway(adminId: string, data: CreateCompanyPaymentGatewayDto) {
        return this.companyPaymentGatewayRepository.create(
            adminId,
            data
        );
    }

    async getCompanyGateways(adminId: string, provider?: ProviderType) {
        return this.companyPaymentGatewayRepository.findByCompany(adminId, provider);
    }
}