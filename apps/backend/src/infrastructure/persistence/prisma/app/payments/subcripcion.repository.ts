import { ForbiddenException, Injectable } from '@nestjs/common';
import { Subscription, SubscriptionStatus } from 'generated/prisma/client';
import { CreateSubscriptionPlanDto } from 'src/aplication/dtos/app/payments/mercadopago/create-subscription-plan.dto';
import { prisma } from 'src/lib/prisma';

export interface SubscriptionInput {
    userId: string;
    planCode: string;
    price: number;
    tripsAllowed: number;
    tripsRemaining: number;
    status: SubscriptionStatus;
    preapprovalId?: string;
    startAt?: Date;
    nextRenewal?: Date;
    subscriptionPlanId: number;
}

@Injectable()
export class PrismaSubscriptionRepository {


    // Crear nueva suscripción
    async save(sub: SubscriptionInput) {
        const user = await prisma.account.findUnique({
            where: { id: sub.userId },
        });

        if (!user) throw new Error(`User with id ${sub.userId} not found`);

        return prisma.subscription.create({
            data: {
                accountId: user.id,
                planCode: sub.planCode,
                price: sub.price,
                tripsAllowed: sub.tripsAllowed,
                tripsRemaining: sub.tripsRemaining,
                status: sub.status,
                preapprovalId: sub.preapprovalId,
                startAt: sub.startAt ?? new Date(),
                nextRenewal: sub.nextRenewal,
                subscriptionPlanId: sub.subscriptionPlanId,
            },
        });
    }

    // Actualizar suscripción
    async update(sub: Subscription) {
        return prisma.subscription.update({
            where: { id: sub.id },
            data: {
                planCode: sub.planCode,
                price: sub.price,
                tripsAllowed: sub.tripsAllowed,
                tripsRemaining: sub.tripsRemaining,
                status: sub.status,
                preapprovalId: sub.preapprovalId,
                startAt: sub.startAt,
                nextRenewal: sub.nextRenewal,
            },
        });
    }
    async validSubscription(accountId: string, date_created: any, next_payment_date: any, payment_type_id: any) {
        const pendingSubscription = await prisma.subscription.findFirst({
            where: {
                accountId: accountId,
                status: 'PENDING',
            },
        });

        if (!pendingSubscription) {
            throw new Error('No pending subscription found for this account.');
        }
        const updatedSubscription = await prisma.subscription.update({
            where: { id: pendingSubscription.id },
            data: { status: 'ACCEPTED', paymentMethod: payment_type_id },
        });
        const plan = await prisma.subscriptionPlan.findFirst({
            where: { id: updatedSubscription.subscriptionPlanId }
        })
        const tripcount = Number(plan?.tripsAllowed)
        const accountSubscription = await prisma.accountSubscription.create({
            data: {
                accountId,
                subscriptionId: updatedSubscription.id,
                active: true,
                tripsRemaining: tripcount,
                startAt: date_created,
                endAt: next_payment_date
            },
        });
        return { updatedSubscription, accountSubscription };
    }

    // Buscar por preapprovalId
    async findByPreapprovalId(preapprovalId: string) {
        return prisma.subscription.findUnique({
            where: { preapprovalId },
        });
    }

    // Descontar viajes por reserva de asiento
    /*    async decrementTrips(userId: string, count: number = 1) {
             return this.prisma.subscription.updateMany({
                 where: {
                     accountId: userId,
                     status: SubscriptionStatus.ACTIVE,
                     tripsRemaining: { gte: count },
                 },
                 data: {
                     tripsRemaining: { decrement: count },
                 },
             });
         }
      */
    // Cancelar suscripción
    async cancel(preapprovalId: string) {
        return prisma.subscription.updateMany({
            where: { preapprovalId },
            data: { status: SubscriptionStatus.CANCELLED },
        });
    }

    // Obtener suscripción activa por usuario
    /*     async findActiveByUser(userId: string) {
              return this.prisma.subscription.findFirst({
                  where: { accountId: userId, status: SubscriptionStatus.ACTIVE },
              });
          } */
    async firstSubcriptionPLan(subscriptionId: number) {
        const subscription = await prisma.subscriptionPlan.findFirst({
            where: { id: subscriptionId },
            select: {
                id: true,
                description: true,
                planCode: true,
                price: true,
                tripsAllowed: true,
                name: true,
            },
        });
        return subscription;
    }

    async createSubscriptionPlan(
        adminId: string,
        data: CreateSubscriptionPlanDto,
    ) {
        // Verificar que el usuario sea administrador
        const account = await prisma.account.findUnique({
            where: { id: adminId },
        });

        if (!account || account.role !== 'Adm') {
            throw new ForbiddenException(
                'El usuario no cuenta con los permisos suficientes para acceder.',
            );
        }

        // Crear el plan de suscripción
        const subscriptionPlan = await prisma.subscriptionPlan.create({
            data: {
                planCode: data.planCode,
                price: data.price,
                tripsAllowed: data.tripsAllowed,
                description: data.description,
                name: data.name,
            },
        });

        return subscriptionPlan;
    }

    // Obtener todos los planes de suscripción
    async findAllSubscriptionPlans() {
        const plans = await prisma.subscriptionPlan.findMany({
            select: {
                id: true,
                planCode: true,
                price: true,
                tripsAllowed: true,
                description: true,
                name: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { price: 'asc' },
        });

        // Marcar "Viajero Plus" como popular
        return plans.map((plan) => ({
            ...plan,
            popular: plan.name === 'Viajero Plus',
        }));
    }
}
