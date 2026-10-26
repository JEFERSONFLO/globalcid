import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';


@Injectable()
export class PrismaPaymentRepository {

    private costoCredito = 4.50; // costo por cada crédito
    async ConfigPayments() {

        const config = await prisma.configPayments.findUnique({
            where: { companyId: 1 },
            select: {
                costCredt: true,
                commission: true
            }
        })

        return config
    }
    async driverPaymentcreate(driverId: string, tripId: string) {
        // 1️⃣ Obtener viaje válido del conductor
        const trip = await prisma.trip.findFirst({
            where: {
                id: tripId,
                driverId,
            },
            select: {
                id: true,
                reservations: {
                    select: {
                        creditUsed: true,
                    },
                },
            },
        });

        if (!trip) {
            throw new NotFoundException("Viaje no encontrado para este conductor");
        }

        // 2️⃣ Sumar créditos usados
        const totalCredits = trip.reservations.reduce(
            (acc, r) => acc + Number(r.creditUsed ?? 0),
            0,
        );

        if (totalCredits <= 0) {
            throw new Error("El viaje no tiene créditos válidos");
        }

        // 3️⃣ Obtener configuración de pagos
        const config = await this.ConfigPayments();

        if (!config || !config.costCredt) {
            throw new Error("Costo por crédito no configurado");
        }

        const costPerCredit = Number(config.costCredt);

        if (Number.isNaN(costPerCredit) || costPerCredit <= 0) {
            throw new Error("Costo por crédito inválido");
        }

        // 4️⃣ Calcular monto final
        const totalAmount = totalCredits * costPerCredit;

        if (Number.isNaN(totalAmount) || totalAmount <= 0) {
            throw new Error(`Monto inválido: ${totalAmount}`);
        }

        // 5️⃣ Crear pago
        const payment = await prisma.driverPayment.create({
            data: {
                amount: totalAmount,
                driver: {
                    connect: { id: driverId },
                },
                trip: {
                    connect: { id: trip.id },
                },
            },
        });

        return payment;
    }




    async getAllDriverPayments(adminId: string) {
        const payments = await prisma.driverPayment.findMany({
            include: {
                trip: {
                    select: {
                        id: true,
                        tripNumber: true,

                    }
                },
                driver: {
                    select: {
                        id: true,
                        alias: true,
                        avatar: true,
                        user: {
                            select: {
                                first_name: true,
                                last_name: true,
                                account: {
                                    select: {
                                        email: true,
                                    }
                                }
                            }
                        },
                        mpAccount: {
                            select: {
                                id: true,
                                collectorId: true,
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        const paymentsSerializable = payments.map(payment => ({
            ...payment,
            driver: {
                ...payment.driver,
                mpAccount: payment.driver.mpAccount
                    ? {
                        ...payment.driver.mpAccount,
                        collectorId: payment.driver.mpAccount.collectorId?.toString(),
                    }
                    : null,
            },
        }));

        return paymentsSerializable;
    }




}