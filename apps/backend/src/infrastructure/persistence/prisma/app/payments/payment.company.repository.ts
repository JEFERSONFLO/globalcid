import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PaymentInputCompany } from 'src/aplication/use-cases/app/Payments/Payment.Company.use-case';

/* import { PaymentInputCompany } from 'src/aplication/use-cases/Payments/Payment.Company.use-case'; */
import { prisma } from 'src/lib/prisma';
import { pendingBusHoldCutoff } from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';

@Injectable()
export class PrismaPaymentCompanyRepository {



    async save(payment: PaymentInputCompany) {
        const reservation = await prisma.reservationBus.findUnique({
            where: { id: payment.reservationId },
        });

        if (!reservation) {
            throw new NotFoundException('Reserva de bus no encontrada.');
        }
        if (reservation.status !== 'PENDING' || reservation.createdAt <= pendingBusHoldCutoff()) {
            throw new ConflictException('La retención de 15 minutos venció. Crea una nueva reserva para pagar.');
        }

        return prisma.reservationPayment.create({
            data: {
                amount: payment.amount,
                status: payment.status,
                createdAt: payment.createdAt ?? new Date(),
                preferenceId: payment.preferenceId!,
                reservationId: payment.reservationId
            },
        });
    }
    /** Crear una preferencia de pago NO confirma una reserva. */
    async updatePreferenceId(savedPaymentId: string, responseId: string) {
        return prisma.reservationPayment.update({
            where: { id: savedPaymentId },
            data: { preferenceId: responseId },
        });
    }

    /**
     * El webhook solo confirma una reserva PENDING vigente y libre de conflictos.
     * Un pago aprobado fuera de plazo queda registrado como tal para conciliación,
     * pero NO rehabilita automáticamente asientos ya liberados.
     */
    async updateStatus(id: string, status: string) {
        return prisma.$transaction(async (tx) => {
            const payment = await tx.reservationPayment.findUnique({
                where: { id },
                select: { id: true, reservationId: true },
            });
            if (!payment) throw new NotFoundException('Pago de reserva de bus no encontrado.');

            // Mismo bloqueo que usan las tres rutas de creación de ReservationBus.
            const reservationRef = await tx.reservationBus.findUnique({
                where: { id: payment.reservationId },
                select: { busAvailabilityId: true },
            });
            if (!reservationRef) throw new NotFoundException('Reserva de bus no encontrada.');
            const locked = await tx.$queryRaw<Array<{ id: string }>>`
              SELECT id FROM public."BusAvailability"
              WHERE id = ${reservationRef.busAvailabilityId}
              FOR UPDATE
            `;
            if (!locked.length) throw new NotFoundException('Salida de la reserva no encontrada.');

            const reservation = await tx.reservationBus.findUnique({
                where: { id: payment.reservationId },
                select: {
                    id: true,
                    status: true,
                    used: true,
                    createdAt: true,
                    busAvailabilityId: true,
                    reservedSeats: { select: { seatId: true } },
                },
            });
            if (!reservation) throw new NotFoundException('Reserva de bus no encontrada.');
            const update = await tx.reservationPayment.update({
                where: { id }, data: { status },
            });
            if (status !== 'approved') {
                // Rechazos/pagos pendientes no pueden confirmar viajes.
                return { update, uptereservation: null, requiresReconciliation: false };
            }
            if (reservation.status === 'ACCEPTED') {
                return { update, uptereservation: reservation, requiresReconciliation: false };
            }
            if (reservation.status !== 'PENDING' ||
                !['ACTIVE', 'UNUSED'].includes(reservation.used) ||
                reservation.createdAt <= pendingBusHoldCutoff()) {
                console.warn(`Reserva ${reservation.id}: pago aprobado fuera del plazo o reserva cerrada. Requiere conciliación/reembolso.`);
                return { update, uptereservation: null, requiresReconciliation: true };
            }
            const seatIds = reservation.reservedSeats.map((seat) => seat.seatId);
            const conflicts = seatIds.length ? await tx.reservationSeatBus.count({
                where: {
                    seatId: { in: seatIds },
                    reservationBus: {
                        id: { not: reservation.id },
                        busAvailabilityId: reservation.busAvailabilityId,
                        used: { in: ['ACTIVE', 'UNUSED'] },
                        OR: [
                            { status: 'ACCEPTED' },
                            { status: 'PENDING', createdAt: { gt: pendingBusHoldCutoff() } },
                        ],
                    },
                },
            }) : 0;
            if (conflicts) {
                console.warn(`Reserva ${reservation.id}: pago aprobado con asientos comprometidos. Requiere conciliación/reembolso.`);
                return { update, uptereservation: null, requiresReconciliation: true };
            }
            const result = await tx.reservationBus.updateMany({
                where: { id: reservation.id, status: 'PENDING', used: { in: ['ACTIVE', 'UNUSED'] } },
                data: { status: 'ACCEPTED' },
            });
            if (result.count !== 1) throw new ConflictException('La reserva cambió durante la confirmación del pago.');
            return {
                update,
                uptereservation: { ...reservation, status: 'ACCEPTED' },
                requiresReconciliation: false,
            };
        });
    }
}
