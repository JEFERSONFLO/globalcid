import { Body, Controller, Get, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { LoginDto } from 'src/aplication/dtos/panelbus/dashboard-bus/auth/login.dto';

import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
import { AuthDashboardBusUseCase } from 'src/aplication/use-cases/panelbus/DashaboardBus/Auth/Auth.DashboardBus.use-case';
import { BUS_SESSION_COOKIE, getBusSessionCookieOptions, setAuthCookies } from 'src/utils/setAuthCookies/setAuthCookies';
import { toString } from 'src/utils/toString/toString';


@ApiTags('Panel - Bus - Auth')
@Controller('Auth-DashboardBus')
export class AuthDashboardBusController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authDashboardBusUseCase: AuthDashboardBusUseCase,
  ) { }
  @Post('admin')
  @ApiBody({ type: LoginDto })
  async loginadmin(@Req() req: Request, @Res() res: Response, @Body() logindto: LoginDto) {
    const ipAddress = toString(req.headers['x-forwarded-for']) || toString(req.ip);
    const userAgent = req.headers['user-agent'] || '';
    const loginResult = await this.authDashboardBusUseCase.excute(logindto, ipAddress, userAgent);
    setAuthCookies(
      res,
      loginResult.access_token,
      loginResult.type,
      logindto.remember_session,
    );
    return res.send({ message: 'Admin logged in' });
  }

  @Get('check-session')
  async checkSession(@Req() req: Request, @Res() res: Response) {
    const token = req.cookies?.[BUS_SESSION_COOKIE];

    if (!token) {
      return res.status(200).send({
        ok: false,
        message: 'No se encontró la sesión',
      });
    }
    try {
      await this.authDashboardBusUseCase.validateAdminToken(token);

      return res.status(200).send({
        ok: true,
        message: 'Sesión válida',
      });
    } catch (err) {
      return res.status(200).send({
        ok: false,
        message: 'Sesión no válida o expirada',
      });
    }
  }

  @Post('logout/admin')
  async logoutadmin(@Req() req: Request, @Res() res: Response) {
    try {
      const token = req.cookies?.[BUS_SESSION_COOKIE];
      if (token) {
        await this.authDashboardBusUseCase.logoutAdmin(token);
      }
    } finally {
      res.clearCookie(BUS_SESSION_COOKIE, getBusSessionCookieOptions());
      res.clearCookie('userType', {
        ...getBusSessionCookieOptions(),
        httpOnly: false,
      });
    }
    return res.send({ ok: true, message: 'Sesión cerrada correctamente' });
  }
}
