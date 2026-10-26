import { Injectable } from '@nestjs/common';
import { PrismaScoreRepository } from 'src/infrastructure/persistence/prisma/app/score/score.repository';
@Injectable()
export class ScoreUseCase {
  constructor(private readonly ScoreRepository: PrismaScoreRepository) {}

  async execute(accountId: string): Promise<any> {
    return this.ScoreRepository.findById(accountId);
  }
}
