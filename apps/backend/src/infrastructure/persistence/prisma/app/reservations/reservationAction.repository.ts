import {
    UnauthorizedException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Prisma, ReservationStatus, ReservationUsed } from 'generated/prisma/client';
import { prisma } from 'src/lib/prisma';


@Injectable()
export class PrismaReservationActionRepository {



    async reservationId(reservationId: string) {
        const reservation = await prisma.reservation.findUnique({
            where: { id: reservationId },
            select: {
                id: true,
                routeId: true,
                creditUsed: true,
                seatsReserved: true,
                passenger: {
                    select: {
                        id: true,
                        account_id: true,
                    },
                },
                route: {
                    select: {
                        id: true,
                        origin: true,
                        destination: true,
                        costPerSeat: true,
                    },
                },
                trip: {
                    select: {
                        id: true,
                        driverId: true,
                        tripNumber: true,
                        driver: {
                            select: {
                                id: true,
                                user: {
                                    select: {
                                        account_id: true,
                                    },
                                },
                            },
                        },
                        status: true,
                    },
                },
            },
        });
        if (!reservation) {
            throw new NotFoundException('Reserva no encontrada');
        }
        return reservation
    }
    async driverValidate(accountId: string) {
        const validDriver = await prisma.user.findFirst({
            where: { account_id: accountId },
            select: {
                driverProfile: {
                    select: {
                        id: true,
                    },
                },
            },
        });
        return validDriver
    }

    async reservationUpdateStatus(reservationId: string, action: ReservationStatus) {

        // Actualizar el estado de la reserva
        const reservationStatus = await prisma.reservation.update({
            where: { id: reservationId },
            data: {
                status: action,
                used: ReservationUsed.UNUSED,
            },
        });
        return reservationStatus
    }

    /*     async validateTripsAndCreditsAndSubscripciones(
            userId: string,
            creditUsed: number,
            tripId: string,
            seatReserved: number
        ) {
    
            const account = await this.prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    account_id: true
                }
            })
            const accountId = account?.account_id || ''
            const subscripciones = await this.prisma.subscription.findFirst({
                where: { accountId: accountId },
                select: {
                    id: true,
                    tripsAllowed: true
                }
            })
            // Obtiene la cantidad de viajes gratuitos disponibles
            const freeTrips = await this.prisma.freeTrip.findMany({
                where: {
                    userId,
                    tripId,
                    used: true
                },
                select: { id: true },
            });
    
    
            const freeTripsCount = freeTrips.length;
    
            // Calcula cuántos asientos deben cobrarse
            const seatsToCharge = seatReserved - freeTripsCount;
    
            if (seatsToCharge <= 0) {
                return {
                    message: 'Todos los asientos cubiertos por viajes gratuitos, no se descuenta crédito.'
                };
            };
    
            // Primero obtenemos el registro de créditos
            const userCredit = await this.prisma.credit.findUnique({
                where: { userId }
            });
    
            if (!userCredit) {
                throw new ForbiddenException('No existe registro de créditos para este usuario.');
            }
    
            // Validar saldo suficiente
            if (userCredit.credits < creditUsed) {
                throw new ForbiddenException('No cuentas con el saldo suficiente.');
            }
    
            // Descontar créditos
            const updatedCredit = await this.prisma.credit.update({
                where: { userId },
                data: {
                    credits: { decrement: creditUsed }
                }
            });
    
            return {
                updatedCredit
            };
        } */
    async validateTripsAndCreditsAndSubscripciones(
        userId: string,
        creditUsed: number,
        tripId: string,
        seatReserved: number,
        tx: Prisma.TransactionClient,
    ) {
        // Obtener cuenta del usuario
        const account = await tx.user.findUnique({
            where: { id: userId },
            select: { id: true, account_id: true }
        });

        const accountId = account?.account_id || '';

        // Obtener suscripción (si existe)
        const subscripcion = await tx.subscription.findFirst({
            where: { accountId },
            select: {
                id: true,
                tripsAllowed: true
            }
        });

        // Obtener trips gratis usados
        const freeTrips = await tx.freeTrip.findMany({
            where: { userId, tripId, used: true },
            select: { id: true }
        });

        const freeTripsCount = freeTrips.length;

        // Determina cuántos asientos quedan por cobrar
        let seatsToCharge = seatReserved - freeTripsCount;

        // Si todos los asientos quedaron cubiertos por viajes gratis → salir
        if (seatsToCharge <= 0) {
            return {
                message: 'Todos los asientos cubiertos por viajes gratuitos, no se descuenta crédito.'
            };
        }

        // -----------------------------------------
        // VALIDAR SUBSCRIPCIÓN (solo si quedan asientos por cobrar)
        // -----------------------------------------
        if (subscripcion && subscripcion.tripsAllowed > 0) {
            const { tripsAllowed } = subscripcion;

            if (tripsAllowed >= seatsToCharge) {
                // La suscripción cubre todos los asientos restantes
                await tx.subscription.update({
                    where: { id: subscripcion.id },
                    data: {
                        tripsAllowed: tripsAllowed - seatsToCharge
                    }
                });

                return {
                    message: 'Asientos cubiertos por la suscripción. No se descuentan créditos.',
                    updatedSubscription: {
                        tripsRemaining: tripsAllowed - seatsToCharge
                    }
                };
            } else {
                // La suscripción cubre parcialmente → restamos lo que puede
                const remainingSeats = seatsToCharge - tripsAllowed;

                await tx.subscription.update({
                    where: { id: subscripcion.id },
                    data: {
                        tripsAllowed: 0
                    }
                });

                seatsToCharge = remainingSeats; // ahora quedan asientos que se cobran por crédito
            }
        }

        // -----------------------------------------
        // SI LLEGA HASTA AQUÍ → COBRAR POR CRÉDITOS
        // -----------------------------------------

        // Obtener registro de créditos
        const userCredit = await tx.credit.findUnique({
            where: { userId }
        });

        if (!userCredit) {
            throw new ForbiddenException('No existe registro de créditos para este usuario.');
        }

        // Validar saldo
        if (userCredit.credits < creditUsed) {
            throw new ForbiddenException('No cuentas con el saldo suficiente.');
        }

        // Descontar créditos
        const updatedCredit = await tx.credit.update({
            where: { userId },
            data: {
                credits: { decrement: creditUsed }
            }
        });

        return {
            message: 'Se descontaron créditos del usuario.',
            updatedCredit
        };
    }


    /* async validateTripsAndCreditsAndSubscripciones(
        userId: string,
        creditUsed: number,
        tripId: string,
        seatReserved: number
    ) {
        console.log("====================================================");
        console.log("📥 DATOS RECIBIDOS EN validateTripsAndCreditsAndSubscripciones");
        console.log("userId:", userId);
        console.log("creditUsed (costo por asiento):", creditUsed);
        console.log("tripId:", tripId);
        console.log("seatReserved:", seatReserved);
        console.log("====================================================");

        // Validaciones básicas
        if (!userId) throw new ForbiddenException('No se recibió el usuario.');
        if (!tripId) throw new ForbiddenException('No se recibió el viaje.');
        if (!seatReserved || seatReserved <= 0) {
            console.log("❌ seatReserved inválido:", seatReserved);
            throw new ForbiddenException('No hay asientos reservados.');
        }
        if (!creditUsed || creditUsed <= 0) {
            console.log("❌ creditUsed inválido:", creditUsed);
            throw new ForbiddenException('Crédito inválido.');
        }

        // Buscar freeTrips del usuario
        console.log("🔍 Buscando freeTrips con filtro:", { userId, tripId, used: true });

        const freeTrips = await this.prisma.freeTrip.findMany({
            where: { userId, tripId, used: true },
            select: { id: true },
        });

        console.log("📦 freeTrips encontrados:", freeTrips);

        const freeTripsCount = freeTrips?.length ?? 0;

        console.log("🔢 freeTripsCount:", freeTripsCount);

        // Calcular asientos a cobrar
        const seatsToCharge = seatReserved - freeTripsCount;

        console.log("🔢 seatsToCharge (seatReserved - freeTripsCount):", seatsToCharge);

        if (seatsToCharge <= 0) {
            console.log("🎉 Todos los asientos cubiertos por viajes gratuitos");
            return {
                message: 'Todos los asientos están cubiertos con viajes gratuitos.',
                totalCost: 0,
                usedFreeTrips: freeTripsCount,
            };
        }



        console.log("💰 totalCost (seatsToCharge * creditUsed):", creditUsed);

        // Buscar créditos del usuario
        const userCredit = await this.prisma.credit.findUnique({
            where: { userId },
        });

        console.log("💳 userCredit:", userCredit);

        if (!userCredit) {
            throw new ForbiddenException('No existe registro de créditos para este usuario.');
        }

        if (userCredit.credits < creditUsed) {
            console.log(
                "❌ SALDO INSUFICIENTE -> créditos del usuario:",
                userCredit.credits,
                "totalCost:",
                creditUsed
            );
            throw new ForbiddenException('No cuentas con saldo suficiente.');
        }

        console.log("✔️ Saldo suficiente. Procediendo a descontar créditos...");

        // Descontar créditos
        const updatedCredit = await this.prisma.credit.update({
            where: { userId },
            data: { credits: { decrement: creditUsed } },
        });

        console.log("💳 updatedCredit:", updatedCredit);

        console.log("====================================================");
        console.log("✔️ VALIDACIÓN FINALIZADA CORRECTAMENTE");
        console.log("====================================================");

        return {
            updatedCredit,
            creditUsed,
            usedFreeTrips: freeTripsCount,
            chargedSeats: seatsToCharge,
        };
    } */

}