
import { InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



/**
 * Marca los asientos como ocupados (isAvailable = false) una vez confirmada la reserva.
 * 
 * @param seatIds IDs de los asientos a marcar como reservados
 */
export const markSeatsAsReserved = async (seatIds: string[]) => {
    if (!seatIds || seatIds.length === 0) {
        throw new BadRequestException('No se proporcionaron IDs de asientos para reservar.');
    }

    try {
        const result = await prisma.seat.updateMany({
            where: {
                id: { in: seatIds },
            },
            data: {
                isAvailable: false,
            },
        });

        if (result.count === 0) {
            throw new InternalServerErrorException('No se pudieron actualizar los asientos.');
        }

        return {
            message: 'Asientos reservados correctamente.',
            updatedCount: result.count,
            seatIds,
        };
    } catch (error: any) {
        throw new InternalServerErrorException(
            `Error al marcar los asientos como reservados: ${error.message}`
        );
    }
};
