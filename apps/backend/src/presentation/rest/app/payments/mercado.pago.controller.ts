// MercadoPagoController.ts
import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { MecadoPagoUseCase } from 'src/aplication/use-cases/app/Payments/MecadoPago.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@Controller('mercadopago')
export class MercadoPagoController {
  constructor(private readonly mpUseCase: MecadoPagoUseCase) { }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('connect')
  async redirectToMP(@CurrentAccount() account: any) {
    const url = await this.mpUseCase.getAuthorizationUrl(account.id);

    return { url };
  }

  @Get('callback')
  async callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.mpUseCase.handleCallback(code, state);

      // Puedes pasar un parámetro de validación si lo necesitas
      const validationCode = encodeURIComponent(result?.validationCode || 'ok');

      const html = `
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Abriendo aplicación...</title>
          <script>
            window.onload = function () {
             const deepLink = 'com.fflorescuba.appreservas://mod/config/payments/Payments';

              window.location.href = deepLink;
              
              // Si no tiene la app, redirige a Play Store después de 2 segundos
              setTimeout(() => {
                window.location.href = 'https://play.google.com/store/apps/details?id=com.fflorescuba.appreservas';
              }, 2000);
            };
          </script>
        </head>
        <body style="font-family:sans-serif; text-align:center; margin-top:50px;">
          <h2>Conectando con la aplicación...</h2>
          <p>Si no se abre automáticamente, <a href="com.fflorescuba.appreservas://Delete/DeleteAccountConfirm?validCode=${validationCode}">haz clic aquí</a>.</p>
        </body>
      </html>
      `;

      res.type('text/html');
      return res.send(html);
    } catch (error:any) {
      console.error(error);
      return res
        .status(500)
        .json({ message: 'Error al conectar la cuenta', error: error.message });
    }
  }

  @Get('pay-driver')
  async payDriver(
    @Query('driverId') driverId: string,
    @Query('credits') credits: number,
  ) {
    const result = await this.mpUseCase.payDriver(driverId, credits);
    return {
      message: `Pago de ${credits} créditos realizado al driver ${driverId}`,
      result,
    };
  }
}
