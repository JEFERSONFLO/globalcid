import {
    Injectable
} from '@nestjs/common';

import { CreateNotificationAdminDto } from 'src/aplication/dtos/admin/notification-admin/notification-admin.dto';
import { PaymentInputCompany } from 'src/aplication/use-cases/app/Payments/Payment.Independent.use-case';
/* import { PaymentInputCompany } from 'src/aplication/use-cases/Payments/Payment.Independent.use-case'; */
import { prisma } from 'src/lib/prisma';


@Injectable()
export class PrismaPaymentIndependentRepository {



    async save(payment: PaymentInputCompany) {
        const reservation = await prisma.reservationBus.findUnique({
            where: { id: payment.reservationId },
        });

        if (!reservation) {
            throw new Error(`User with id ${payment.reservationId} not found`);
        }






        return prisma.reservationPayment.create({
            data: {
                amount: payment.amount,
                status: payment.status,
                createdAt: payment.createdAt ?? new Date(),
                preferenceId: payment.preferenceId,
                reservationId: payment.reservationId
            },
        });


    }
    async updatePreferenceId(savedPaymentId: string, responseId: string) {
        return await prisma.reservationPayment.update({
            where: { id: savedPaymentId },
            data: {
                preferenceId: responseId,
                reservation: { update: { status: 'ACCEPTED' } }
            }
        })
    }
    async updateStatus(id: string, status: string) {
        return prisma.reservationPayment.update({
            where: { id },
            data: { status },
        });
    }

}