import { BadGatewayException, Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/client';
import { CreditType, FreeTripReason, SubscriptionStatus }  from 'generated/prisma/client';

import { CreditsDto } from 'src/aplication/dtos/app/credits/credits.dto';
import { CreditsRepository } from 'src/domain/repositories/app/credits/credits.repository';
import { prisma } from 'src/lib/prisma';


type SubscriptionPlanDetails = {
  id: number;
  planCode: string;
  name: string;
  price: number;
  tripsAllowed: number;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type SubscriptionDetails = {
  id: number;
  active: boolean;
  tripsRemaining: number;
  startAt: Date;
  endAt: Date | null;
  subscription: {
    id: number;
    planCode: string;
    price: number;
    tripsAllowed: number;
    status: SubscriptionStatus;
    paymentMethod: string | null;
    plan: SubscriptionPlanDetails;
  };
} | null;



@Injectable()
export class PrismaCreditsRepository implements CreditsRepository {

  async findByIdUser(id: string): Promise<any> {
    const account = await prisma.account.findFirst({
      where: { id },
      select: {
        users: {
          select: {
            id: true,
          },
        },
        accountSubscriptions: {
          where: { active: true },
          select: {
            id: true,
            active: true,
            tripsRemaining: true,
            startAt: true,
            endAt: true,
            subscription: {
              select: {
                id: true,
                planCode: true,
                price: true,
                tripsAllowed: true,
                tripsRemaining: true,
                status: true,
                paymentMethod: true,
                subscriptionPlan: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                    price: true,
                    tripsAllowed: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!account) {
      throw new BadGatewayException("usuario no encontrado");
    }

    const userId = account.users[0].id;

    const credit = await prisma.credit.findFirst({
      where: { userId },
      select: {
        amount: true,
        credits: true,
      },
    });

    const amount = credit ? Number(credit.amount) : 0;
    const credits = credit ? Number(credit.credits) : 0;

    const activeSubscription = account.accountSubscriptions[0] || null;
    let subscriptionDetails/* : SubscriptionDetails = null; */

    if (activeSubscription) {
      subscriptionDetails = {
        id: activeSubscription.id,
        active: activeSubscription.active,
        tripsRemaining: account.accountSubscriptions[0].subscription.tripsAllowed,
        startAt: activeSubscription.startAt,
        endAt: activeSubscription.endAt,

        subscription: {
          id: activeSubscription.subscription.id,
          planCode: activeSubscription.subscription.planCode,
          price: activeSubscription.subscription.price,
          tripsAllowed: account.accountSubscriptions[0].subscription.tripsRemaining,
          status: activeSubscription.subscription.status,
          paymentMethod: activeSubscription.subscription.paymentMethod,

          plan: activeSubscription.subscription.subscriptionPlan,
        },
      };
    }

    return {
      amount,
      credits,
      subscription: subscriptionDetails,
    };
  }





  async incrementCredit(accountId: string, data: CreditsDto) {
    const user = await prisma.user.findFirst({
      where: { account_id: accountId }
    });

    const userId = String(user?.id);

    // Validación defensiva: excluir registros con fechas inválidas
    const existingCredit = await prisma.credit.findFirst({
      where: {
        userId: userId,
        createdAt: {
          gt: new Date('2000-01-01') // solo buscar registros con fechas válidas
        }
      }
    });

    if (!existingCredit) {
      // Si no existe, crear el crédito con el monto de la recarga
      await prisma.credit.create({
        data: {
          userId: userId,
          amount: data.amount,
          type: CreditType.Recharge
        },
      });
    } else {
      // Si ya existe, sumar el monto actual con el de la recarga
      return await prisma.credit.update({
        where: {
          id: existingCredit.id
        },
        data: {
          amount: {
            increment: data.amount
          },
          type: CreditType.Recharge
        },
      });
    }
  }





  async createCredit(id: string): Promise<any> {
    const usercreate = await prisma.user.findFirst({
      where: { id: id }
    })

    if (!usercreate) {
      throw new BadGatewayException('Usuario no encontrado')
    }
    await prisma.credit.create({
      data: {
        userId: id,
        amount: "00.00",
        type: CreditType.Recharge
      }
    })
  }

  async validCredits(accountId: string): Promise<true | string> {
    const user = await prisma.user.findFirst({
      where: { account_id: accountId }
    });

    if (!user) {
      throw new BadGatewayException(
        'El usuario no se encuentra disponible o su cuenta fue suspendida. Consulte a un administrador en caso esto sea un error.'
      );
    }

    const credit = await prisma.credit.findFirst({
      where: { userId: user.id },
      select: {
        amount: true,
        id: true
      }
    });

    const amount = new Decimal(credit?.amount ?? 0);
    const hasBalance = amount.greaterThan(0);

    // Buscar viajes gratis NO usados
    const freeTrips = await prisma.freeTrip.findMany({
      where: {
        userId: user.id,
        reason: FreeTripReason.WelcomeBonus,
        used: false
      }
    });

    const remainingTrips = freeTrips.length;

    // No saldo y sin viajes gratis
    if (!hasBalance && remainingTrips === 0) {
      return 'Te quedaste sin saldo disponible y no tienes viajes gratis. Por favor realiza una recarga para seguir viajando.';
    }

    // No saldo pero sí viajes gratis
    if (!hasBalance && remainingTrips > 0) {
      if (remainingTrips === 1) {
        return 'Solo te queda 1 viaje gratis disponible.';
      }
      return `🎉 Bienvenido, se te otorgaron ${remainingTrips} viajes gratis. ¡Aprovéchalos!`;
    }

    return true;
  }




}
