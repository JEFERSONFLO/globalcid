import { Body, Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SubscriptionPaymentDto } from 'src/aplication/dtos/app/payments/mercadopago/create-subscription.dto';
import { CreateSubscriptionPlanDto } from 'src/aplication/dtos/app/payments/mercadopago/create-subscription-plan.dto';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
import { Response } from 'express';
import { SubscriptionUseCase } from 'src/aplication/use-cases/app/Payments/SubscriptionUseCase';
@ApiTags('Aplication - Payments - Subscription - Credits')
@Controller('Subscriptions')
export class SubscriptionOfCreditsController {
  constructor(private readonly subUseCase: SubscriptionUseCase) { }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('create')
  async create(
    @CurrentAccount() account: any,
    @Body() data: SubscriptionPaymentDto,
  ) {
    const res = await this.subUseCase.createPreapproval(account.id, data);
    return { init_point: res.init_point };
  }

  // payments.controller.ts
  @Post('webhook')
  async webhook(@Body() subscriptionData: any) {
    // Llamada a tu UseCase que maneja suscripciones
    await this.subUseCase.handleWebhook(subscriptionData);

    return { status: 'ok' };
  }

  @UseGuards(AdminJwtGuard)
  @Post('create/package')
  async createSubscription(
    @CurrentAdmin() admin: any,
    @Body() data: CreateSubscriptionPlanDto,
  ) {
    return this.subUseCase.createSubscription(admin.id, data);
  }
  @Get('plans')
  async getPlans() {
    return this.subUseCase.getAllSubscriptionPlans();
  }
  @Get('mp-callback')
  async mpCallback(
    @Res() res: Response,
  ) {
    try {
      const html = `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Abriendo aplicación...</title>
        <script>
          // Redirige automáticamente al abrir la página
          window.onload = function () {
            window.location.href = 'com.fflorescuba.appreservas://';
          };
        </script>
      </head>
      <body style="font-family:sans-serif; text-align:center; margin-top:50px;">
        <h2>Conectando con la aplicación...</h2>
        <p>Si no se abre automáticamente, <a href="com.fflorescuba.appreservas://">haz clic aquí</a>.</p>
      </body>
    </html>
    `;

      res.type('text/html');
      return res.send(html);
    } catch (error: any) {
      console.error(error);
      return res
        .status(500)
        .json({ message: 'Error al procesar la suscripción', error: error.message });
    }
  }


}
