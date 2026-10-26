import { Module } from "@nestjs/common";
import { PaymentRetryController } from "./payment.retry.controller";
import { PaymentRetryUseCase } from "src/aplication/use-cases/app/Payments/Retry/PaymentRetry.use-case";
import { PrismaPaymentRetryRepository } from "src/infrastructure/persistence/prisma/app/payments/Retry/PaymentRetry.repository";
import { ConfigModule } from "@nestjs/config";
import { MarketplaceUseCase } from "src/aplication/use-cases/app/Payments/Marketplace/Marketplace.use-case";
import { PrismaPaymentCompanyRepository } from "src/infrastructure/persistence/prisma/app/payments/payment.company.repository";
import { PrismaSubjectToCompanyRepository } from "src/infrastructure/persistence/prisma/CompanyTenant/subjectToCompany/subjectToCompany.repository";

@Module({
    imports:[ConfigModule],
    controllers:[PaymentRetryController],
    providers:[PaymentRetryUseCase,PrismaPaymentRetryRepository,
        MarketplaceUseCase,PrismaPaymentCompanyRepository,PrismaSubjectToCompanyRepository
    ]
})
export class AppRetryPaymentModule{}