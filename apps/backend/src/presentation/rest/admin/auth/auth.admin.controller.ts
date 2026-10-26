import { Body, Controller, Get, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { LoginDto } from 'src/aplication/dtos/admin/login.dto';
import { LoginAdminUseCase } from 'src/aplication/use-cases/admin/auth/login.admin.use-case';
import { ADMIN_SESSION_COOKIE, getAdminSessionCookieOptions } from 'src/config/auth/admin-session-cookie.config';
function toString(value: string | string[] | undefined): string {
  if (!value) return '';
  return Array.isArray(value) ? value[0] : value;
}

@ApiTags('Panel - Admin - Auth')
@Controller('auth')
export class LoginAdminController {
  constructor(
    private readonly authUseCase: LoginAdminUseCase,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiBody({ type: LoginDto })
  async loginadmin(@Req() req: Request, @Res() res: Response, @Body() logindto: LoginDto) {
    const ipAddress = toString(req.headers['x-forwarded-for']) || toString(req.ip);
    const userAgent = req.headers['user-agent'] || '';

    const loginResult = await this.authUseCase.excute(logindto, ipAddress, userAgent);

    const token = loginResult.access_token;
    const dosHoras = 2 * 60 * 60 * 1000;
    const veinteDias = 20 * 24 * 60 * 60 * 1000;

    const maxAge = logindto.remember_session ? veinteDias : dosHoras;
    res.cookie(
      ADMIN_SESSION_COOKIE,
      token,
      getAdminSessionCookieOptions(process.env.NODE_ENV, maxAge),
    );

    return res.send({ ok: true, message: 'Admin logged in' });
  }

  @Get('check-session')
  async checkSession(@Req() req: Request, @Res() res: Response) {
    const token = req.cookies?.[ADMIN_SESSION_COOKIE];
    if (!token) {
      throw new UnauthorizedException({
        code: 'INVALID_SESSION',
        message: 'Sesión inválida o expirada',
      });
    }

    try {
      await this.authUseCase.validateAdminToken(token);
      return res.send({
        ok: true,
        message: 'Sesión válida',
      });
    } catch {
      throw new UnauthorizedException({
        code: 'INVALID_SESSION',
        message: 'Sesión inválida o expirada',
      });
    }
  }

  @Post('logout')
  async logoutadmin(@Req() req: Request, @Res() res: Response) {
    const token = req.cookies?.[ADMIN_SESSION_COOKIE];

    try {
      if (token) {
        await this.authUseCase.logoutAdmin(token);
      }
    } finally {
      res.clearCookie(ADMIN_SESSION_COOKIE, getAdminSessionCookieOptions(process.env.NODE_ENV));
    }

    return res.send({
      ok: true,
      message: 'Sesión cerrada correctamente',
    });
  }
}
