import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler/dist/throttler.decorator';
import { CreateCreditPlanDto } from 'src/aplication/dtos/app/payments/credit-plan.dto';
import { OfferDto } from 'src/aplication/dtos/app/payments/offer.dto';
import { PaymentCreditsUseCase } from 'src/aplication/use-cases/app/Payments/Payment.Credits.use-case';


import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Panel - Admin - Package - Credits - Management')
@Controller('PaymentsCredits')
export class PaymentsCreditsController {
    constructor(private readonly paymentsCreditsUseCase: PaymentCreditsUseCase) { }
    @UseGuards(AdminJwtGuard)
    @Post('create/package')
    async createPackage(
        @CurrentAdmin() accountId: any,
        @Body() creditPlanDto: CreateCreditPlanDto,
    ) {
        return this.paymentsCreditsUseCase.createPackage(
            accountId.id,
            creditPlanDto,
        );
    }
    @UseGuards(AdminJwtGuard)
    @Post('create/package/offer')
    async createPackageOffer(
        @CurrentAdmin() accountId: any,
        @Body() offerDto: OfferDto,
    ) {
        return this.paymentsCreditsUseCase.createPackageOffer(
            accountId.id,
            offerDto,
        );
    }
    @Get('list/packages')
    async listPackages(@Query('hasOffer') hasOffer?: string) {
        return this.paymentsCreditsUseCase.listPackages(
            hasOffer !== undefined ? hasOffer === 'true' : undefined
        );
    }



}
