import { Injectable } from '@nestjs/common';
import { PrismaLogoutRepository } from 'src/infrastructure/persistence/prisma/app/auth/logout.repository';
@Injectable()
export class LogoutUseCase {
  constructor(private readonly LogoutRepository: PrismaLogoutRepository) { }
  async logout(accountId: string, token: string): Promise<{ message: string }> {
    return this.LogoutRepository.logout(accountId, token);
  }
  async validateToken(token: string): Promise<{ valid: boolean }> {
    return this.LogoutRepository.validateToken(token);
  }
}
