import { Injectable } from '@nestjs/common';
import { PrismaUserAdminRepository } from 'src/infrastructure/persistence/prisma/admin/user/user.admin.repository';
@Injectable()
export class UserAdminUseCase {
  constructor(
    private readonly userAdminRepository: PrismaUserAdminRepository,
  ) {}

  async suspendUser(admin: string, id: string): Promise<void> {
    // Validate credentials
    await this.userAdminRepository.suspendUser(admin, id);
  }

  async deleteUser(admin: string, id: string): Promise<void> {
    // Validate credentials
    await this.userAdminRepository.deleteUser(admin, id);
  }
}
