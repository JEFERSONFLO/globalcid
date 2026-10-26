// src/presentation/rest/user.controller.ts
import { Controller, Delete, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DeleteUseCase } from 'src/aplication/use-cases/app/account/delete.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
import { Response } from 'express';

@ApiTags('Aplication - Management - Account')
@Controller('account')
export class AccountController {
  constructor(private readonly deleteUseCase: DeleteUseCase) { }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('delete/me/account')
  async DeletemyAccount(@CurrentAccount() account: any) {
    return this.deleteUseCase.execute(account.id);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Delete('valid/delete/me/account/:validationCode')
  async deleteMyAccountValid(
    @CurrentAccount() account: any,
    @Param('validationCode') validationCode: string,
  ) {
    return this.deleteUseCase.validDeletemeAccount(account.id, validationCode);
  }
  @Get('send/:validationCode')
  openApp(
    @Param('validationCode') validationCode: string,
    @Res() res: Response
  ) {
    const html = `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Abriendo aplicación...</title>
        <script>
          window.onload = function () {
            const deepLink = 'com.fflorescuba.appreservas://Delete/DeleteAccountConfirm?validCode=${validationCode}';
            window.location.href = deepLink;
            setTimeout(() => {
              window.location.href = 'https://play.google.com/store/apps/details?id=com.fflorescuba.appreservas';
            }, 2000);
          };
        </script>
      </head>
      <body>
        <p>Intentando abrir la aplicación...</p>
      </body>
    </html>
  `;

    res.type('text/html');
    res.send(html);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Delete('delete/:id')
  async DeleteById(@CurrentAdmin() account: any, @Param('id') id: string) {
    return this.deleteUseCase.deleteAccountById(id, account.id);
  }
}
