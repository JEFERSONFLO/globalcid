import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { CreditType, FreeTripReason } from 'generated/prisma/client';
import { generateIndexId } from 'src/infrastructure/persistence/prisma/app/user/user.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class RegisterUseCase {
  async execute(data: {
    email: string;
    phone: string;
    password: string;
    first_name: string;
    last_name: string;
  }): Promise<{ message: string; id: string }> {
    const email = data.email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(data.password, 10);

    try {
      const account = await prisma.$transaction(async (tx) => {
        const createdAccount = await tx.account.create({
          data: {
            email,
            phone: data.phone.trim(),
            password: hashedPassword,
          },
        });
        const user = await tx.user.create({
          data: {
            account_id: createdAccount.id,
            first_name: data.first_name.trim(),
            last_name: data.last_name.trim(),
            index_id: generateIndexId(),
            avatar:
              's3://globalcid-public/local/Files/default/default.png',
          },
        });
        await tx.passengerScore.create({
          data: {
            currentScore: 100,
            userId: user.id,
            lastPenaltyReason: null,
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
        await tx.freeTrip.createMany({
          data: [
            { userId: user.id, reason: FreeTripReason.WelcomeBonus },
            { userId: user.id, reason: FreeTripReason.WelcomeBonus },
          ],
        });
        return createdAccount;
      });

      return { message: 'Registro exitoso', id: account.id };
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('El correo ya está registrado');
      }
      throw error;
    }
  }
}
