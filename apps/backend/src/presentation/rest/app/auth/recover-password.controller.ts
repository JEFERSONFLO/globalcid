import { Body, Controller, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import {
  ChangePasswordDto,
  RecoverPasswordDto,
  ResetPasswordDto,
} from 'src/aplication/dtos/admin/auth/reset-password.dto';
import { ValidCodeDto } from 'src/aplication/dtos/admin/auth/validate-code.dto';
import { RecoverPasswordUseCase } from 'src/aplication/use-cases/app/auth/recoverPassword.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Application - Auth - Recover')
@Controller('recover-password')
export class RecoverPasswordController {
  constructor(
    private readonly recoverPasswordUseCase: RecoverPasswordUseCase,
  ) {}

  @Post()
  @Throttle({ default: { limit: 3, ttl: 15 * 60_000 } })
  @ApiBody({ type: RecoverPasswordDto })
  recoverPassword(@Body() data: RecoverPasswordDto) {
    return this.recoverPasswordUseCase.recoverPassword(data);
  }

  @Post('validate/code')
  @Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })
  @ApiBody({ type: ValidCodeDto })
  validateCode(@Body() data: ValidCodeDto) {
    return this.recoverPasswordUseCase.validateCode(data);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })
  @ApiBody({ type: ResetPasswordDto })
  resetPassword(@Body() data: ResetPasswordDto) {
    return this.recoverPasswordUseCase.resetPassword(data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Patch('change-password')
  @ApiBody({ type: ChangePasswordDto })
  changePassword(
    @Body() data: ChangePasswordDto,
    @CurrentAccount() account: { id: string },
  ) {
    return this.recoverPasswordUseCase.changePassword(account.id, data);
  }
}
