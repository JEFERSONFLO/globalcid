import { Injectable } from '@nestjs/common';
import { ChangePasswordDto } from 'src/aplication/dtos/admin/auth/reset-password.dto';
import {
  RecoverPassword,
  ResetPassword,
} from 'src/aplication/interfaces/recoverPassword.interface';
import { ValidCode } from 'src/aplication/interfaces/validateCode.interface';
import { PrismaRecoverPasswordRepository } from 'src/infrastructure/persistence/prisma/admin/auth/recover-password.repository';
@Injectable()
export class RecoverPasswordUseCase {
  constructor(
    private readonly RecoverPasswordRepository: PrismaRecoverPasswordRepository,
  ) { }
  async recoverPassword(recoverPassword: RecoverPassword) {
    return this.RecoverPasswordRepository.recoverPassword(recoverPassword);
  }
  async validateCode(code: ValidCode) {
    return this.RecoverPasswordRepository.validateCode(code);
  }
  async resetPassword(data: ResetPassword) {
    return this.RecoverPasswordRepository.resetPassword(data);
  }


  async changePassword(accountId: string, data: ChangePasswordDto) {
    return this.RecoverPasswordRepository.changePassword(accountId, data);
  }
}
