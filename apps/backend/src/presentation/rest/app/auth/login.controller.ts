import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';

import { LoginUseCase } from 'src/aplication/use-cases/app/auth/login.use-case';

import { LoginDto } from 'src/aplication/dtos/app/app.login.dto';
import { Request } from 'express';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
import { Throttle } from '@nestjs/throttler';

interface AuthenticatedAccount {
  id: string;
  email: string;
  role: string;
}
function toString(value: string | string[] | undefined): string {
  if (!value) return '';
  return Array.isArray(value) ? value[0] : value;
}

@ApiTags('Aplication - Auth')
@Controller('login')
export class LoginController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiBody({ type: LoginDto })
  async login(@Req() req: Request, @Body() logindto: LoginDto) {
    const ipAddress = toString(req.headers['x-forwarded-for']) || toString(req.ip);
    const userAgent = req.headers['user-agent'] || '';

    return this.loginUseCase.excute(logindto, ipAddress, userAgent);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('check-session')
  checkSession(@CurrentAccount() account: AuthenticatedAccount) {
    return {
      valid: true,
      user: {
        id: account.id,
        email: account.email,
        role: account.role,
      },
    };
  }

  /*  @Get('check-session')
   async checkSession(@Req() req: Request, @Res() res: Response) {
     const token = req.cookies?.access_token;
     if (!token) {
       return res.status(200).send({
         ok: false,
         message: 'No se encontró la cookie access_token',
       });
     }
 
     try {
       this.jwtService.verify(token);
       await this.authUseCase.validateAdminToken(token);
       return res.send({
         ok: true,
         message: 'Sesión válida',
       });
     } catch (err) {
       return res.status(200).send({
         ok: false,
         message: 'Sesión no válida o expirada',
       });
     }
   } */
}
