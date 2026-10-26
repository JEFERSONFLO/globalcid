import {
    UnauthorizedException,
    ForbiddenException,
    Injectable,
    BadGatewayException,
} from '@nestjs/common';

import { PaymentRetryRepository, ValidateReservationResult } from 'src/domain/repositories/app/payments/Retry/PaymentRetry.repository';
import { prisma } from 'src/lib/prisma';
import { accountValidUser } from 'src/utils/admin-utils';


@Injectable()
export class PrismaPaymentRetryRepository implements PaymentRetryRepository {


    async validateReservation(accountId: string, id: string): Promise<ValidateReservationResult> {

        const user = await accountValidUser(accountId)

        const reservation = await prisma.reservationBus.findUnique({
            where: { id: id, passengerId: user.users[0].id },
            select: {
                id: true,
                totalPrice: true,
                busAvailability: {
                    select: {
                        id: true,
                        busId: true,
                    }
                }
            }
        })
        if (!reservation) {
            throw new ForbiddenException("este recurso no te pertenece.")
        }
        const bus = await prisma.bus.findUnique({
            where: { id: reservation?.busAvailability.busId },
            select: {
                id: true,
                companyId: true,
            }
        })
        const company = await prisma.companyTenant.findUnique({
            where: { id: bus?.companyId },
            select: {
                id: true,
                subscriptions: {
                    select: {
                        id: true,
                    }
                }
            }
        })
        const subscriptionId = company?.subscriptions[0].id
        const plan = await prisma.subscriptionPayment.findUnique({
            where: { id: subscriptionId },
            select: {
                billingType: true,
            }
        })
        if (!plan) {
            throw new BadGatewayException("El plan no existe");
        }

        if (!plan.billingType) {
            throw new BadGatewayException("El plan no tiene un tipo de facturación válido");
        }

        switch (plan.billingType) {
            case "COMMISSION":
                return { reservation, valid: true, billingType: "COMMISSION" };

            case "SUBSCRIPTION":
                return { reservation, valid: true, billingType: "SUBSCRIPTION" };

            default:
                throw new BadGatewayException("Tipo de facturación desconocido");
        }
    }


    async paymentRetry(accountId: string, id: string): Promise<any> {

    }
}