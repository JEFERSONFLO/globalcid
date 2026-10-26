import {
  UnauthorizedException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { ScoreRepository } from 'src/domain/repositories/app/score/score.repository';
import { now } from '../auth/logout.repository';
import { convertScoreToStars } from 'src/utils/driver.utils';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaScoreRepository implements ScoreRepository {


  async findById(accountId: string): Promise<any> {
    const account = await prisma.account.findFirst({
      where: { id: accountId },
      select: {
        users: {
          select: {
            id: true,
          },
        },
      },
    });
    const score = await prisma.passengerScore.findFirst({
      where: { userId: account?.users[0].id },
    });
    return score || 'no tienes ningun puntaje registrado contacta con soporte';
  }
  async create(accountId: string) {
    const account = await prisma.account.findFirst({
      where: { id: accountId },
      select: {
        users: {
          select: {
            id: true,
          },
        },
      },
    });
    const user = account?.users?.[0];
    if (!user) throw new Error('No user associated with account');
    await prisma.passengerScore.create({
      data: {
        currentScore: 100,
        userId: user.id,
        lastPenaltyReason: null,
        updatedAt: now,
      },
    });
  }
  async createScoreDriver(accountId: string, driverId: string) {
    const account = await prisma.account.findFirst({
      where: { id: accountId },
      select: {
        users: {
          select: {
            id: true,
          },
        },
      },
    });

    await prisma.driverScore.create({
      data: {
        currentScore: 100,
        driverProfileId: driverId,
        lastPenaltyReason: null,
        updatedAt: now,
      },
    });
  }
}
