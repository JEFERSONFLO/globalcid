
import { NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



interface RouteCostResult {
    routeId: string;
    costPerSeat: number;
    totalCost: number;
}

/**
 * Valida que la ruta exista, calcula el costo total y verifica créditos del usuario.
 * Si el usuario tiene créditos suficientes, se descuentan automáticamente.
 *
 * @param idRoute ID de la ruta
 * @param paidSeats Número de asientos a cobrar
 * @param userId ID del usuario que hace la reserva
 * @returns objeto con información de la ruta y costo total
 * @throws NotFoundException si la ruta o créditos del usuario no existen
 * @throws ForbiddenException si el usuario no tiene saldo suficiente
 */
export const validateRouteAndDeductCredits = async (
    idRoute: string,
    paidSeats: number,
    userId: string
): Promise<RouteCostResult> => {
    try {
        // Validar parámetros de entrada
        if (!idRoute || !userId) {
            throw new NotFoundException('ID de ruta o usuario no proporcionado.');
        }

        if (paidSeats <= 0) {
            throw new ForbiddenException('El número de asientos debe ser mayor a cero.');
        }

        // 1. Validar que la ruta exista y esté activa
        const route = await prisma.route.findFirst({
            where: {
                id: idRoute,
                // Puedes agregar más condiciones si necesitas validar estado
                // isActive: true, etc.
            },
            select: {
                id: true,
                costPerSeat: true,
            },
        });

        if (!route) {
            throw new NotFoundException(`La ruta con ID ${idRoute} no existe.`);
        }

        if (!route.costPerSeat || route.costPerSeat <= 0) {
            throw new ForbiddenException('La ruta no tiene un costo válido por asiento.');
        }

        const costPerSeat = route.costPerSeat;
        const totalCost = costPerSeat * paidSeats;

        // 2. Obtener y validar créditos del usuario
        const userCredits = await prisma.credit.findUnique({
            where: { userId },
            select: { credits: true },
        });

        if (!userCredits) {
            throw new NotFoundException(`No se encontraron créditos para el usuario ${userId}.`);
        }

        const currentCredits = userCredits.credits ?? 0;

        // 3. Validar saldo suficiente con mensaje claro
        if (currentCredits < totalCost) {
            throw new ForbiddenException(
                `El usuario no cuenta con saldo suficiente para realizar esta reservación. ` +
                `Saldo disponible: $${currentCredits}, Total requerido: $${totalCost}`
            );
        }

        // 4. Descontar los créditos (solo si pasa todas las validaciones)
        await prisma.credit.update({
            where: { userId },
            data: {
                credits: { decrement: totalCost },
            },
        });

        // 5. Retornar información de la ruta y costo
        return {
            routeId: route.id,
            costPerSeat: costPerSeat,
            totalCost,
        };

    } catch (error) {
        // Si el error ya es una excepción HTTP, la relanzamos
        if (error instanceof NotFoundException || error instanceof ForbiddenException) {
            throw error;
        }

        // Para otros errores (como de base de datos), lanzamos un error genérico
        throw new InternalServerErrorException(
            'Error interno al procesar la reservación. Por favor, intente nuevamente.'
        );
    }
};