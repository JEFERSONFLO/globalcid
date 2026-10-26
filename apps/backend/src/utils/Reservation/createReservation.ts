
import { InternalServerErrorException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



/**
 * Crea una reservación para un usuario en un viaje y ruta específicos.
 *
 * @param tripId ID del viaje
 * @param userId ID del usuario
 * @param seatCount Número de asientos reservados
 * @param routeId ID de la ruta
 * @param totalCost Costo total de la reservación
 * @returns la reservación creada
 */
export const createReservation = async (
    tripId: string,
    userId: string,
    seatCount: number,
    routeId: string,
    totalCost: number
) => {
    try {
        const reservation = await prisma.reservation.create({
            data: {
                tripId,
                passengerId: userId,
                seatsReserved: seatCount,
                routeId,
                creditUsed: totalCost,
            },
        });
        return reservation;
    } catch (error: any) {
        throw new InternalServerErrorException(
            `Error al crear la reservación: ${error.message}`
        );
    }
};

/**
 * Crea los registros de ReservationSeat para una reservación específica.
 *
 * @param reservationId ID de la reservación
 * @param seatIds Array de IDs de asientos a asociar
 * @returns información de la creación (cantidad creada)
 */
export const createReservationSeats = async (
    reservationId: string,
    seatIds: string[]
) => {
    if (!seatIds || seatIds.length === 0) {
        throw new InternalServerErrorException('No se proporcionaron asientos para asociar.');
    }

    try {
        const result = await prisma.reservationSeat.createMany({
            data: seatIds.map((seatId) => ({
                reservationId,
                seatId,
            })),
        });

        return {
            message: 'Asientos asociados correctamente a la reservación.',
            createdCount: result.count,
            seatIds,
        };
    } catch (error: any) {
        throw new InternalServerErrorException(
            `Error al asociar los asientos a la reservación: ${error.message}`
        );
    }
};
