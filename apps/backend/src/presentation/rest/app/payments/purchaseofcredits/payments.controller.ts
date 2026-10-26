import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { MercadoPagoPayment, MercadoPagoPaymentDto } from 'src/aplication/dtos/app/payments/mercadopago/mercado-pago-payment.dto';
import { PaymentUseCase } from 'src/aplication/use-cases/app/Payments/Payment.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
class PagoConductorDto {
    pasajeroId!: string;
    conductorId!: string;
    creditos!: number;
    viajeId!: string;
}
@ApiTags('Aplication - Payments - Credits')
@Controller('Payments')
export class PurchaseOfCreditsController {
    constructor(private readonly paymentsUseCase: PaymentUseCase) { }
    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @ApiBody({ type: MercadoPagoPaymentDto })
    @Post('create-preference/credits')
    async createPreference(
        @CurrentAccount() account: any,
        @Body() data: MercadoPagoPayment,
    ) {
        const preferenceResponse = await this.paymentsUseCase.createPreference(
            account.id,
            data,
        );

        return {
            checkoutUrl: preferenceResponse.init_point,
        };
    }

    // payments.controller.ts
    @Post('webhook')
    async webhook(@Body() paymentData: any) {
        console.log('Webhook recibido:', paymentData);
        await this.paymentsUseCase.handleWebhook(paymentData);
        return { status: 'ok' };
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @Post('pagar-conductor')
    @ApiBody({ type: PagoConductorDto })
    async pagarConductor(@Body() body: PagoConductorDto) {
        const { pasajeroId, conductorId, creditos, viajeId } = body;

        const resultado = await this.paymentsUseCase.payoutToDriver(
            pasajeroId,
            conductorId,
            creditos,
            viajeId,
        );

        return {
            status: 'ok',
            data: resultado,
        };
    }
}
