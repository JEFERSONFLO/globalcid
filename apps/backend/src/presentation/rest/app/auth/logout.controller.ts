import { Controller, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LogoutUseCase } from 'src/aplication/use-cases/app/auth/logout.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Aplication - Auth')
@Controller('logout')
export class LogoutController {
  constructor(private readonly logoutUseCase: LogoutUseCase) { }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post()
  async logout(@Req() req: Request, @CurrentAccount() account: any) {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1]; // "Bearer <token>"
    return this.logoutUseCase.logout(account.id, token);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('validate-token-auth')
  async validateTokenAuth(@Req() req: Request) {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1]; // "Bearer <token>"
    return this.logoutUseCase.validateToken(token);
  }

}
