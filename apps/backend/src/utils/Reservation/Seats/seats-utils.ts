
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



/**
 * Valida que los asientos existan y estén disponibles para un vehículo.
 * Devuelve los IDs validados como string[].
 *
 * @param vehicleId ID del vehículo
 * @param seatIds Array de asientos a validar (string o { idSeat: string })
 */
export const validateSeatsByVehicle = async (
    vehicleId: string,
    seatIds: (string | { idSeat: string })[]
): Promise<string[]> => {
    if (!seatIds || seatIds.length === 0) {
        throw new ForbiddenException('No se proporcionaron asientos para validar.');
    }

    // Normalizar los IDs de los asientos
    const normalizedSeatIds = seatIds
        .map((s) => (typeof s === 'string' ? s : s.idSeat)?.trim())
        .filter(Boolean) as string[];

    // Buscar los asientos en la DB para el vehículo
    const dbSeats = await prisma.seat.findMany({
        where: {
            vehicleId,
            id: { in: normalizedSeatIds },
        },
        select: {
            id: true,
            isAvailable: true,
        },
    });

    const dbIds = dbSeats.map((s) => s.id);

    // Validar existencia
    const notFound = normalizedSeatIds.filter((id) => !dbIds.includes(id));
    if (notFound.length > 0) {
        throw new NotFoundException(`Los asientos no existen: ${notFound.join(', ')}`);
    }

    // Validar disponibilidad
    const notAvailable = dbSeats.filter((s) => !s.isAvailable).map((s) => s.id);
    if (notAvailable.length > 0) {
        throw new ForbiddenException(`Los asientos no están disponibles: ${notAvailable.join(', ')}`);
    }

    return normalizedSeatIds;
};
