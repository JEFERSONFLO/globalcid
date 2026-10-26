import { Injectable } from '@nestjs/common';
import { AdminPasswordRecoveryRepository } from 'src/infrastructure/persistence/prisma/admin/auth/admin-password-recovery.repository';

@Injectable()
export class AdminPasswordRecoveryUseCase {
  constructor(
    private readonly passwordRecoveryRepository: AdminPasswordRecoveryRepository,
  ) {}

  requestCode(email: string, context: { ipAddress?: string; userAgent?: string } = {}) {
    return this.passwordRecoveryRepository.requestCode(email, context);
  }

  validateCode(code: string, context: { ipAddress?: string; userAgent?: string } = {}) {
    return this.passwordRecoveryRepository.validateCode(code, context);
  }

  resetPassword(data: { code: string; password: string }, context: { ipAddress?: string; userAgent?: string } = {}) {
    return this.passwordRecoveryRepository.resetPassword(data, context);
  }
}
