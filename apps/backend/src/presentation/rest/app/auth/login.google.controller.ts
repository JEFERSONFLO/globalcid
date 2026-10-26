import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { GoogleLoginDto } from 'src/aplication/dtos/admin/login.dto';
import { GoogleLoginUseCase } from 'src/aplication/use-cases/app/auth/google.login.use-case';

function toString(value: string | string[] | undefined): string {
  if (!value) return '';
  return Array.isArray(value) ? value[0] : value;
}
@ApiTags('Aplication - Auth')
@ApiTags('auth')
@Controller('auth')
export class GoogleLoginController {
  constructor(private readonly googleLoginUseCase: GoogleLoginUseCase) { }

  @Post('google-login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiBody({ type: GoogleLoginDto })
  async loginWithGoogle(@Req() req: Request, @Body() body: GoogleLoginDto) {
    const { idToken } = body;
    const ipAddress =
      toString(req.headers['x-forwarded-for']) || toString(req.ip);
    const userAgent = req.headers['user-agent'] || '';
    return this.googleLoginUseCase.execute(idToken, ipAddress, userAgent);
  }



}
