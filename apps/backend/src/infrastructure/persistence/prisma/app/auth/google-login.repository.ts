// src/infrastructure/persistence/prisma/google.repository.ts
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Account, CreditType, FreeTripReason } from 'generated/prisma/client';
import { GoogleUser } from 'src/aplication/interfaces/auth.interface';
import { generateIndexId } from '../user/user.repository';
import { prisma } from 'src/lib/prisma';
import { hashSessionToken } from 'src/utils/auth/session-token.util';

@Injectable()
export class PrismaGoogleRepository {
  constructor(
    private readonly jwtService: JwtService,
  ) { }

  async findByEmail(email: string) {
    return prisma.account.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: {
        identities: {
          where: { provider: 'google' },
          select: { provider: true, providerId: true },
        },
      },
    });
  }

  async linkGoogleIdentity(accountId: string, providerId: string) {
    return prisma.identity.create({
      data: { provider: 'google', providerId, accountId },
    });
  }

  async createFromGoogle(
    googleUser: GoogleUser,
    ipAddress: string,
    userAgent: string,
  ) {
    const [firstName, ...lastNameParts] = googleUser.name.split(' ');
    const lastName = lastNameParts.join(' ');

    const { account } = await prisma.$transaction(async (tx) => {
      const account = await tx.account.create({
        data: { email: googleUser.email.trim().toLowerCase() },
      });
      await tx.identity.create({
        data: {
          provider: 'google',
          providerId: googleUser.sub,
          accountId: account.id,
        },
      });
      const user = await tx.user.create({
        data: {
          account_id: account.id,
          first_name: firstName,
          last_name: lastName,
          avatar: googleUser.picture,
          index_id: generateIndexId(),
        },
      });
      await tx.credit.create({
        data: {
          userId: user.id,
          credits: 0,
          amount: '0.00',
          type: CreditType.Recharge,
        },
      });
      await tx.passengerScore.create({
        data: {
          currentScore: 100,
          userId: user.id,
          lastPenaltyReason: null,
        },
      });
      await tx.freeTrip.createMany({
        data: [
          { userId: user.id, reason: FreeTripReason.WelcomeBonus },
          { userId: user.id, reason: FreeTripReason.WelcomeBonus },
        ],
      });
      return { account };
    });

    const token = await this.createToken(account);
    await this.replaceSession(account.id, token, ipAddress, userAgent);
    return { access_token: token };
  }

  async loginExistingUser(
    account: Pick<Account, 'id' | 'email' | 'role'>,
    ipAddress: string,
    userAgent: string,
  ) {
    const token = await this.createToken(account);
    await this.replaceSession(account.id, token, ipAddress, userAgent);

    const driverCheck = await prisma.account.findUnique({
      where: { email: account.email },
      select: {
        users: {
          select: {
            is_driver: true,
            driverProfile: {
              select: {
                status: true,
              },
            },
          },
        },
      },
    });

    const user = driverCheck?.users?.[0];
    const response: {
      access_token: string;
      driver?: { is_driver: boolean; status: unknown };
    } = { access_token: token };
    if (user?.is_driver) {
      response.driver = {
        is_driver: user.is_driver,
        status: user.driverProfile?.status,
      };
    }
    return response;
  }

  private createToken(account: Pick<Account, 'id' | 'email' | 'role'>) {
    const payload = {
      id: account.id,
      email: account.email,
      role: account.role,
    };
    const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;
    return this.jwtService.signAsync(payload, {
      expiresIn: SEVEN_DAYS_IN_SECONDS,
    });
  }

  private async replaceSession(
    accountId: string,
    token: string,
    ipAddress: string,
    userAgent: string,
  ) {
    const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;
    const expiresAt = new Date(Date.now() + SEVEN_DAYS_IN_SECONDS * 1000);
    await prisma.$transaction(async (tx) => {
      await tx.session.updateMany({
        where: {
          account_id: accountId,
          is_active: true,
        },
        data: { is_active: false },
      });
      await tx.session.create({
        data: {
          account_id: accountId,
          session_token: hashSessionToken(token),
          expires_at: expiresAt,
          is_active: true,
        },
      });
      await tx.loginLog.create({
        data: {
          account_id: accountId,
          login_time: new Date(),
          ip_address: ipAddress,
          user_agent: userAgent,
          success: true,
        },
      });
    });
  }
}
