import { Injectable } from '@nestjs/common';
import { AdminPasswordRecoveryRepository } from 'src/infrastructure/persistence/prisma/admin/auth/admin-password-recovery.repository';

@Injectable()
export class AdminPasswordRecoveryUseCase {
  constructor(
    private readonly passwordRecoveryRepository: AdminPasswordRecoveryRepository,
  ) {}

  requestCode(email: string) {
    return this.passwordRecoveryRepository.requestCode(email);
  }

  validateCode(code: string) {
    return this.passwordRecoveryRepository.validateCode(code);
  }

  resetPassword(data: { code: string; password: string }) {
    return this.passwordRecoveryRepository.resetPassword(data);
  }
}
