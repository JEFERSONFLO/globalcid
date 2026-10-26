import { Injectable } from '@nestjs/common';
import { PrismaAccountRepository } from 'src/infrastructure/persistence/prisma/app/account/account.repository';
@Injectable()
export class DeleteUseCase {
  constructor(private readonly deleteRepository: PrismaAccountRepository) {}

  async execute(id: string): Promise<any> {
    return await this.deleteRepository.deleteAccount(id);
  }
  async validDeletemeAccount(accountId: string, validationCode: string) {
    return await this.deleteRepository.validDeleteAccountMe(
      accountId,
      validationCode,
    );
  }
  async deleteAccountById(id: string, requesterId: string) {
    return await this.deleteRepository.deleteAccountById(id, requesterId);
  }
}
