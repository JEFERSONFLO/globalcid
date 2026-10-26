import {
    UnauthorizedException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    BadRequestException,
    InternalServerErrorException,
} from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



@Injectable()
export class PrismaValidacionesReservationRepository {

    async validateUserActiveAndScore(accountId: string) {
        const user = await prisma.account.findFirst({
            where: { id: accountId },
            select: {
                status: true,
                users: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        avatar: true,
                        passengerScore: {
                            select: {
                                currentScore: true,
                            },
                        },
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException(`No se encontró un usuario con el ID: ${accountId}`);
        }

        if (user.status !== "Active") {
            throw new ForbiddenException("El usuario existe pero no está activo para realizar esta acción.");
        }

        const score = user.users?.[0]?.passengerScore?.[0]?.currentScore;
        if (score === undefined || score === null) {
            throw new BadRequestException("No se pudo determinar el puntaje del usuario.");
        }

        if (score < 40) {
            throw new ForbiddenException(`El usuario tiene un puntaje de ${score}, insuficiente para realizar esta acción (mínimo requerido: 40).`);
        }

        return { message: true, user };
    }

    async validateDriverApprovedAndScore(driverId: string) {

        const driver = await prisma.driverProfile.findFirst({
            where: { id: driverId },
            select: {
                id: true,
                status: true,
                user: {
                    select: {
                        account_id: true,
                    }
                },
                driverScore: {
                    select: {
                        currentScore: true,
                    },
                },
            },
        });

        if (!driver) {
            throw new NotFoundException(`No se encontró un conductor con el ID: ${driverId}`);
        }

        if (driver.status !== "Approved") {
            throw new ForbiddenException("El conductor existe pero no está aprobado para realizar viajes.");
        }

        const score = driver.driverScore?.currentScore;
        if (score === undefined || score === null) {
            throw new BadRequestException("No se pudo determinar el puntaje del conductor.");
        }

        if (score < 40) {
            throw new ForbiddenException(`El conductor tiene un puntaje de ${score}, insuficiente para realizar viajes (mínimo requerido: 40).`);
        }

        return { message: true, driver };

    }


    /*     async validateAndUseFreeTrips(userId: string, seatLength: number, tripId: string) {
            console.log("datos de length de los asientos", seatLength)
            const seats = Number(seatLength);
    
            if (isNaN(seats) || seats <= 0) {
                throw new ForbiddenException("El número de asientos debe ser mayor a cero.");
            }
            // Iniciamos transacción para asegurar atomicidad
            return await this.prisma.$transaction(async (prisma) => {
                const freeTrips = await prisma.freeTrip.findMany({
                    where: {
                        userId,
                        used: false,
                        tripId: null,
                    },
                    select: { id: true },
                    orderBy: { id: 'asc' },
                });
    
                if (!freeTrips.length) {
                    return {
                        message: true,
                        freeSeats: 0,
                        paidSeats: seatLength,
                        tripsUsed: [],
                    };
                }
    
                const freeSeats = Math.min(seatLength, freeTrips.length);
                const paidSeats = seatLength - freeSeats;
                const tripsToUse = freeTrips.slice(0, freeSeats);
    
                // Solo actualizar si hay viajes gratis
                if (tripsToUse.length > 0) {
                    await prisma.freeTrip.updateMany({
                        where: { id: { in: tripsToUse.map(t => t.id) } },
                        data: { used: true, tripId },
                    });
                }
    
                return {
                    message: true,
                    freeSeats,
                    paidSeats,
                    tripsUsed: tripsToUse,
                };
            });
        }
     */
    async validateAndUseFreeTrips(userId: string, seatLength: number, tripId: string) {
        const seats = Number(seatLength);

        if (isNaN(seats) || seats <= 0) {
            throw new ForbiddenException("El número de asientos debe ser mayor a cero.");
        }

        return await prisma.$transaction(async (prisma) => {
            // Buscar free trips disponibles
            const freeTrips = await prisma.freeTrip.findMany({
                where: {
                    userId,
                    used: false,
                    tripId: null,
                },
                select: { id: true },
                orderBy: { id: 'asc' },
            });

            // -----------------------------
            // CASO 1: NO HAY FREE TRIPS → VALIDAR SUBSCRIPCIÓN
            // -----------------------------
            if (!freeTrips.length) {
                const user = await prisma.user.findUnique({
                    where: { id: userId },
                    select: { account_id: true }
                });

                const subscripcion = await prisma.subscription.findFirst({
                    where: { accountId: user?.account_id || '' },
                    select: { id: true, tripsAllowed: true }
                });

                if (subscripcion && subscripcion.tripsAllowed > 0) {
                    const { tripsAllowed } = subscripcion;

                    // Si la subscripción cubre todos los asientos
                    if (tripsAllowed >= seatLength) {
                        /* await prisma.subscription.update({
                            where: { id: subscripcion.id },
                            data: { tripsAllowed: tripsAllowed - seatLength }
                        });
 */
                        return {
                            message: true,
                            freeSeats: seatLength,
                            paidSeats: 0,
                            tripsUsed: [], // No se usan freeTrips
                            subscriptionUsed: seatLength
                        };
                    }

                    // Si solo cubre una parte
                    const freeSeats = tripsAllowed;
                    const paidSeats = seatLength - tripsAllowed;

                    /*                     await prisma.subscription.update({
                                            where: { id: subscripcion.id },
                                            data: { tripsAllowed: 0 }
                                        });
                     */
                    return {
                        message: true,
                        freeSeats,
                        paidSeats,
                        tripsUsed: [],
                        subscriptionUsed: freeSeats
                    };
                }

                // No hay freeTrips ni suscripción → todo pagado
                return {
                    message: true,
                    freeSeats: 0,
                    paidSeats: seatLength,
                    tripsUsed: [],
                };
            }

            // -----------------------------
            // CASO 2: SÍ HAY FREE TRIPS (funciona igual que antes)
            // -----------------------------
            const freeSeats = Math.min(seatLength, freeTrips.length);
            const paidSeats = seatLength - freeSeats;

            const tripsToUse = freeTrips.slice(0, freeSeats);

            if (tripsToUse.length > 0) {
                await prisma.freeTrip.updateMany({
                    where: { id: { in: tripsToUse.map(t => t.id) } },
                    data: { used: true, tripId },
                });
            }

            return {
                message: true,
                freeSeats,
                paidSeats,
                tripsUsed: tripsToUse,
            };
        });
    }


    async validateRouteAndDeductCredits(
        idRoute: string,
        paidSeats: number,
        userId: string
    ) {
        try {
            // Validar parámetros de entrada
            if (!idRoute || !userId) {
                throw new NotFoundException('ID de ruta o usuario no proporcionado.');
            }


            // 1. Validar que la ruta exista y esté activa
            const route = await prisma.route.findFirst({
                where: {
                    id: idRoute,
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

            const currentCredits = userCredits.credits;

            // 3. Validar saldo suficiente con mensaje claro
            if (currentCredits < totalCost) {
                throw new ForbiddenException(
                    `El usuario no cuenta con saldo suficiente para realizar esta reservación. ` +
                    `Saldo disponible: $${currentCredits}, Total requerido: $${totalCost}`
                );
            }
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
    }



    async validateSeatsByVehicle(vehicleId: string,
        seatIds: (string | { idSeat: string })[]) {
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


    }

    async markSeatsAsReserved(
        seatIds: string[]
    ) {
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
        } catch (error:any) {
            throw new InternalServerErrorException(
                `Error al marcar los asientos como reservados: ${error.message}`
            );
        }
    }





    async createReservation(
        tripId: string,
        userId: string,
        seatCount: number,
        routeId: string,
        totalCost: number
    ) {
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
        } catch (error:any) {
            throw new InternalServerErrorException(
                `Error al crear la reservación: ${error.message}`
            );
        }

    }


    async createReservationSeats(

        reservationId: string,
        seatIds: string[]
    ) {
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
        } catch (error:any) {
            throw new InternalServerErrorException(
                `Error al asociar los asientos a la reservación: ${error.message}`
            );
        }
    }






}