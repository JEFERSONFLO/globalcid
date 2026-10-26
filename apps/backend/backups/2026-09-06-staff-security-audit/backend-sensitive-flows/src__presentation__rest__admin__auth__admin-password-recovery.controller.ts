import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsString, Length, Matches } from 'class-validator';
import {
  RecoverPasswordDto,
  ResetPasswordDto,
} from 'src/aplication/dtos/admin/auth/reset-password.dto';
import { AdminPasswordRecoveryUseCase } from 'src/aplication/use-cases/admin/auth/admin-password-recovery.use-case';

class ValidateRecoveryCodeDto {
  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/)
  code!: string;
}

@ApiTags('Panel - Admin - Auth')
@Controller('auth/recover-password')
export class AdminPasswordRecoveryController {
  constructor(
    private readonly passwordRecoveryUseCase: AdminPasswordRecoveryUseCase,
  ) {}

  @Post()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @ApiBody({ type: RecoverPasswordDto })
  requestCode(@Body() data: RecoverPasswordDto) {
    return this.passwordRecoveryUseCase.requestCode(data.email);
  }

  @Post('validate-code')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  validateCode(@Body() data: ValidateRecoveryCodeDto) {
    return this.passwordRecoveryUseCase.validateCode(data.code);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiBody({ type: ResetPasswordDto })
  resetPassword(@Body() data: ResetPasswordDto) {
    return this.passwordRecoveryUseCase.resetPassword(data);
  }
}
