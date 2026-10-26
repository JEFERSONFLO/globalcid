import { Injectable } from '@nestjs/common';

import { CreditPlanDTO, OfferDTO } from 'src/aplication/interfaces/app/payments/payments.interface';
import { PrismaPaymentscreditsRepository } from 'src/infrastructure/persistence/prisma/app/payments/paymentscredits.repository';
@Injectable()
export class PaymentCreditsUseCase {
    constructor(
        private readonly PaymentCreditsRepository: PrismaPaymentscreditsRepository,
    ) { }

    async createPackage(
        accountId: string,
        creditPlanDto: CreditPlanDTO,
    ): Promise<any> {
        return this.PaymentCreditsRepository.createPackage(
            accountId,
            creditPlanDto,
        );
    }

    async createPackageOffer(
        accountId: string,
        offerDto: OfferDTO,
    ): Promise<any> {
        return this.PaymentCreditsRepository.createPackageOffer(
            accountId,
            offerDto,
        );
    }
    async listPackages(hasOffer?: boolean) {
        return this.PaymentCreditsRepository.listPackages(hasOffer);
    }

}
