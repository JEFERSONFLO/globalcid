
import { ForbiddenException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



/**
 * Valida si un usuario tiene suficientes viajes gratis disponibles para cubrir los asientos,
 * devuelve cuántos asientos se cubren con viajes gratis y cuántos se deben cobrar,
 * y marca los viajes gratis como usados asignándoles el tripId correspondiente.
 * 
 * @param userId ID del usuario
 * @param seatLength Número de asientos a cubrir
 * @param tripId ID del viaje asociado a los viajes gratis
 */
export const validateAndUseFreeTrips = async (
    userId: string,
    seatLength: number,
    tripId: string
) => {
    if (seatLength <= 0) {
        throw new ForbiddenException("El número de asientos debe ser mayor a cero.");
    }
    
    const freeTrips = await prisma.freeTrip.findMany({
        where: {
            userId,
            used: false,
            tripId: null,
        },
        select: {
            id: true,
        },
        orderBy: { id: 'asc' }, // opcional: asegurar orden consistente
    });

    const availableTrips = freeTrips.length;

    if (availableTrips === 0) {
        // Todos los asientos se cobrarán
        return {
            message: true,
            freeSeats: 0,
            paidSeats: seatLength,
            tripsUsed: [],
        };
    }

    const freeSeats = Math.min(seatLength, availableTrips); // asientos cubiertos por viajes gratis
    const paidSeats = seatLength - freeSeats; // asientos que se deben cobrar
    const tripsToUse = freeTrips.slice(0, freeSeats);

    // Actualizar los viajes gratis usados en la base de datos
    await prisma.freeTrip.updateMany({
        where: {
            id: { in: tripsToUse.map(t => t.id) },
        },
        data: {
            used: true,
            tripId,
        },
    });

    return {
        message: true,
        freeSeats,
        paidSeats,
        tripsUsed: tripsToUse,
    };
}
