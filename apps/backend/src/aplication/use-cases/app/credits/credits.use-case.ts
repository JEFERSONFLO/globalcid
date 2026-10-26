import { Injectable } from '@nestjs/common';
import { CreditsDto } from 'src/aplication/dtos/app/credits/credits.dto';
import { PrismaCreditsRepository } from 'src/infrastructure/persistence/credits/credits.repository';
@Injectable()
export class CreditsUseCase {
  constructor(private readonly CreditsRepository: PrismaCreditsRepository) { }

  async findByIdUser(accountId: string): Promise<any> {
    return this.CreditsRepository.findByIdUser(accountId);
  }

  async RechargeByUser(data: CreditsDto, accountId: string) {

    return await this.CreditsRepository.incrementCredit(accountId, data)
  }


  async CreateCredit(accountId: string) {
    return this.CreditsRepository.createCredit(accountId)
  }

  async validCredits(accountId: string) {
    return await this.CreditsRepository.validCredits(accountId)
  }
}
