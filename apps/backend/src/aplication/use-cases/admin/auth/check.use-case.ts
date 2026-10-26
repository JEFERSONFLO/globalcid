import { Injectable } from '@nestjs/common';
import { PrismaCheckRepository } from 'src/infrastructure/persistence/prisma/admin/auth/check/check.repository';
@Injectable()
export class CheckUseCase {
  constructor(private readonly checkRepository: PrismaCheckRepository) { }

  async validateAdminToken(token: string) {
    return this.checkRepository.validateAdminToken(token);
  }
  async logoutAdmin(token: string) {
    return this.checkRepository.logoutAdmin(token)
  }



  async validateTokenUsers(token: string) {
    return this.checkRepository.validateTokenUsers(token);
  }
}
