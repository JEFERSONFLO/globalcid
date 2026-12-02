import { Body, Controller, Headers, Injectable, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreateIndependentPreferenceDto } from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { PaymentsIndependentUseCase } from 'src/aplication/use-cases/app/Payments/Payment.Independent.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Payments - Independent reservations')
@Injectable()
@Controller('Payments/Independent')
export class PaymentsIndependentController {
  constructor(private readonly paymentsIndependentUseCase: PaymentsIndependentUseCase) {}

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: CreateIndependentPreferenceDto })
  @Post('create-preference')
  async createPreference(
    @CurrentAccount() account: { id: string },
    @Body() data: CreateIndependentPreferenceDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    const preferenceResponse = await this.paymentsIndependentUseCase.createPreference(
      account.id,
      data,
      idempotencyKey,
    );

    return {
      checkoutUrl: preferenceResponse.init_point,
      reservationId: preferenceResponse.reservationId,
      expiresAt: preferenceResponse.expiresAt,
    };
  }

  @Post('webhook')
  async webhook(
    @Body()
    paymentData: {
      id?: string | number;
      type?: string;
      action?: string;
      data?: { id?: string | number };
    },
    @Query('data.id') dataId?: string,
    @Headers('x-signature') xSignature?: string,
    @Headers('x-request-id') xRequestId?: string,
  ) {
    await this.paymentsIndependentUseCase.handleWebhook({
      body: paymentData,
      dataId,
      xSignature,
      xRequestId,
    });
    return { status: 'ok' };
  }
}
