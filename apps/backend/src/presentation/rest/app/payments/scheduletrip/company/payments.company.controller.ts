import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import { MarketplaceUseCase } from 'src/aplication/use-cases/app/Payments/Marketplace/Marketplace.use-case';

import { PaymentCompanyUseCase } from 'src/aplication/use-cases/app/Payments/Payment.Company.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Payments - Empresa')
@Controller('Payments/company')
export class PaymentsCompanyController {
    constructor(private readonly paymentsCompanyUseCase: PaymentCompanyUseCase,
        private readonly marketplaceUseCase: MarketplaceUseCase
    ) { }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @ApiBody({ type: ConfirmReservationDto })
    @Post('create-preference')
    async createPreference(
        @CurrentAccount() account: any,
        @Body() data: ConfirmReservationDto,
    ) {
        console.log("data recibida", data)
        const preferenceResponse =
            await this.paymentsCompanyUseCase.createPreference(account.id, data);
        console.log("preferenceResponse", preferenceResponse.init_point,)
        return {
            checkoutUrl: preferenceResponse.init_point,
        };
    }
    // payments.controller.ts
    @Post('webhook')
    async webhook(@Body() paymentData: any) {
        console.log('Webhook recibido pago por suscripcion:', paymentData);
        await this.paymentsCompanyUseCase.handleWebhook(paymentData);
        return { status: 'ok' };
    }



    @Post('test/webhook')
    async testMRKPLACEwebhook(@Body() paymentData: any) {
        console.log('Webhook recibido pago por comision:', paymentData);

        await this.marketplaceUseCase.processNotification(paymentData);

        return { status: 'ok' };
    }








}
/*  marketplace_fee: 5, */

/*     @Post('test/create-preference')
    async testMRKPLACE(

    ) {
        const preferenceResponse =
            await this.marketplaceUseCase.createMarketplacePayment();
        return {
            checkoutUrl: preferenceResponse.init_point,
        };
    } 
        
    
    
    @Get('test/create-checkDriverPaymentMethods')
    async checkDriverPaymentMethods(

    ) {
        return this.marketplaceUseCase.checkDriverPaymentMethods()
    }



    */