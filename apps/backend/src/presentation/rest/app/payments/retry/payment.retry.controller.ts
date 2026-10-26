import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PaymentRetryUseCase } from 'src/aplication/use-cases/app/Payments/Retry/PaymentRetry.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@Controller('PaymentRetry')
export class PaymentRetryController {
    constructor(private readonly paymentRetryUseCase: PaymentRetryUseCase) { }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @Post('PaymentRetry/:id')
    async PaymentRetryController(@CurrentAccount() account: any, @Param('id') id: string) {
        const preferenceResponse = await this.paymentRetryUseCase.paymentRetry(account.id, id);
        return {
            checkoutUrl: preferenceResponse.init_point,
        };
    }
}
