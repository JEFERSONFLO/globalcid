import {
  Controller,
  Get,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { Response } from 'express';
import { OauthMercadoPagoUseCase } from 'src/aplication/use-cases/app/OAuth/oauth.mercado.pago.use-case';



ApiTags('Panel - Bus - PIf')
@ApiBearerAuth()
@Controller('oauht/mercadopago')
export class AuhMercadoPagoController {
  constructor(private readonly oauthmercadopagousecase: OauthMercadoPagoUseCase) { }


  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('connect')
  async redirectToMP(@CurrentAdminCompany() account: any) {
    const url = await this.oauthmercadopagousecase.getAuthorizationUrl(account.id);

    return { url };
  }


  @Get('callback')
  async callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.oauthmercadopagousecase.handleCallback(code, state);

      const html = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8" />
            <title>Resultado</title>
            <style>
                body { font-family: sans-serif; padding: 20px; }
                pre { 
                    background: #f5f5f5; 
                    padding: 15px; 
                    border-radius: 6px; 
                    overflow-x: auto; 
                }
            </style>
        </head>
        <body>
            <h2>Resultado de la conexión</h2>
            <pre>${JSON.stringify(result, null, 2)}</pre>
        </body>
        </html>
        `;

      res.type('text/html');
      return res.send(html);

    } catch (error: any) {
      console.error(error);
      return res
        .status(500)
        .json({ message: 'Error al conectar la cuenta', error: error.message });
    }
  }

}