import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TyposNotificationCompanyTenant } from 'generated/prisma/enums';
import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import { ConfirmReservationPostDto } from 'src/aplication/dtos/panelbus/post/post.dto';
import { ReservationValidator } from 'src/aplication/validators/reservation.validator';
import { prisma } from 'src/lib/prisma';
import { parseReservationBusSeatIds, validateAndLockBusSeatReservation, occupiedSeatsForBusDeparture } from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';

@Injectable()
export class PrismaPostRepository {
    async listBusAdmin(accounId: string, date: string, routeId: string) {
        const company = await prisma.companyUser.findFirst({
            where: { id: accounId },
            select: {
                companyId: true,
            },
        });
        const id = company?.companyId;
        const hasTime = date.includes(':');
        let where: any;

        if (hasTime) {
            const iso = date.replace(' ', 'T') + 'Z';
            where = {
                startDate: new Date(iso),
                bus: { companyId: id, routeId },
            };
        } else {
            const start = new Date(`${date}T00:00:00.000Z`);
            const end = new Date(`${date}T23:59:59.999Z`);
            where = {
                startDate: { gte: start, lte: end },
                bus: { companyId: id, routeId },
            };
        }
        const buses = await prisma.busAvailability.findMany({
            where,
            select: {
                id: true,
                available: true,
                departureTime: true,
                durationMinutes: true,
                arrivalTime: true,
                price: true,
                arrivalTerminal: {
                    select: {
                        name: true,
                        address: true,
                    },
                },
                departureTerminal: {
                    select: {
                        name: true,
                        address: true,
                    },
                },
                bus: {
                    select: {
                        id: true,
                        name: true,
                        model: true,
                        plate: true,
                        floors: true,
                        seatsTotal: true,
                        allowPackages: true,
                        //maxSize: true,
                        /*  maxWeight: true,
                         maxLength:true,
                         maxWidth:true,
                         maxHeight:true, */
                        type: true,
                        services: {
                            select: {
                                id: true,
                                service: {
                                    select: {
                                        name: true,
                                        icon: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        return buses.map(b => ({
            ...b,
            price: Number(b.price),
        }));
    }

    async busById(accounId: string, id: string) {
        const company = await prisma.companyUser.findFirst({
            where: { id: accounId },
            select: {
                companyId: true,
            },
        });
        const idcompany = company?.companyId;

        const bus = await prisma.busAvailability.findFirst({
            where: { id, bus: { companyId: idcompany } },

            select: {
                id: true,

                price: true,

                bus: {
                    select: {
                        id: true,
                        name: true,
                        model: true,
                        plate: true,
                        floors: true,
                        seatsTotal: true,
                        allowPackages: true,
                        type: true,
                        precioEncomiendas: true,
                        //maxSize: true,
                        cargoMaxWeight: true,
                        cargoMaxLength: true,
                        cargoMaxWidth: true,
                        cargoMaxHeight: true,
                        /* LÍMITES POR PAQUETE */
                        packageMaxWeight: true,
                        packageMaxLength: true,
                        packageMaxWidth: true,
                        packageMaxHeight: true,
                        packagePricePerM3: true,
                        packagePricePerKg: true,
                        svgLayout: {
                            select: {
                                id: true,
                                floors: {
                                    select: {
                                        id: true,
                                        svgMarkup: true,
                                        seats: {
                                            select: {
                                                id: true,
                                                svgSeatId: true,
                                            }
                                        }
                                    },
                                },
                            },
                        },
                        services: {
                            select: {
                                id: true,
                                service: {
                                    select: {
                                        name: true,
                                        icon: true,
                                    },
                                },
                            },
                        },
                        seats: {
                            select: {
                                id: true,
                                bookingStatus: true,
                                name: true,
                                operationalStatus: true,
                                svgSeatId: true,

                            }
                        }
                    },
                },
            },
        });

        if (!bus) return null;
        const occupied = await occupiedSeatsForBusDeparture(prisma, bus.id);
        return {
            ...bus,
            bus: {
                ...bus.bus,
                seats: bus.bus.seats.map((seat) => ({
                    ...seat,
                    bookingStatus: occupied.has(seat.id) ? 'RESERVED' : 'AVAILABLE',
                })),
            },
        };

    }

    /**
     * Recuperación de una venta COBRADA en caja, con aislamiento por empresa.
     * No deduce el estado fiscal de FAT: el esquema no almacena su id externo.
     * No emite comprobantes, no crea reservas y no modifica pagos.
     */
    async recuperarVentaCaja(accountId: string, reservationId: string) {
        const company = await prisma.companyUser.findFirst({
            where: { id: accountId, isActive: true },
            select: { companyId: true },
        });
        if (!company) throw new NotFoundException('Venta de caja no encontrada.');

        const sale = await prisma.reservationBus.findFirst({
            where: {
                id: reservationId,
                bus: { companyId: company.companyId },
                busAvailability: { companyTenantId: company.companyId },
            },
            select: {
                id: true,
                status: true,
                used: true,
                createdAt: true,
                totalPrice: true,
                seatsReserved: true,
                passengerclient: {
                    select: { id: true, firstName: true, lastName: true, documentNumber: true },
                },
                bus: { select: { plate: true } },
                busAvailability: { select: { id: true, startDate: true } },
                reservedSeats: { select: { seat: { select: { name: true } } } },
                payments: {
                    where: { status: 'approved', method: { startsWith: 'CAJA:' } },
                    select: { id: true, amount: true, method: true, createdAt: true },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        // Un pago web, una reserva PENDING o una reserva ajena NO son ventas de caja.
        if (!sale || !sale.payments.length) {
            throw new NotFoundException('Venta de caja no encontrada.');
        }

        const paid = sale.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
        const amount = sale.totalPrice === null ? null : Number(sale.totalPrice);
        const requiresPaymentReview = sale.payments.length !== 1 ||
            amount === null || Math.abs(Math.round(paid * 100) - Math.round(amount * 100)) > 0 ||
            sale.status !== 'ACCEPTED';

        return {
            reservationId: sale.id,
            reservationStatus: sale.status,
            reservationUsed: sale.used,
            createdAt: sale.createdAt,
            totalPrice: amount,
            seatsReserved: sale.seatsReserved,
            seats: sale.reservedSeats.map(item => item.seat.name),
            client: sale.passengerclient,
            busPlate: sale.bus.plate,
            busAvailabilityId: sale.busAvailability.id,
            departureDate: sale.busAvailability.startDate,
            payments: sale.payments.map(payment => ({
                id: payment.id,
                amount: Number(payment.amount),
                method: payment.method,
                createdAt: payment.createdAt,
                status: 'approved' as const,
            })),
            paidAmount: Math.round(paid * 100) / 100,
            requiresPaymentReview,
            // FAT no devuelve aquí un ID fiscal persistido: NO afirmar ISSUED o REVIEW.
            invoiceStatus: 'UNVERIFIED' as const,
            invoiceVerificationRequired: true,
            canRetryInvoice: false,
            message: 'Cobro encontrado. Verifica en FAT si ya se emitió el comprobante antes de cualquier reintento. No cobres ni crees otra reserva.',
        };
    }

    async facturaReservation(accountId: string, data: ConfirmReservationPostDto) {
        const company = await prisma.companyUser.findFirst({
            where: { id: accountId },
            select: { companyId: true },
        });
        if (!company) throw new BadRequestException('Usuario de empresa no encontrado.');
        // Este endpoint es una VENTA COBRADA, no una reserva temporal.
        // Nunca aceptar un comprobante fiscal como sustituto de la confirmación del cobro.
        if (data.paymentReceived !== true ||
            typeof data.paymentMethodCode !== 'string' ||
            !data.paymentMethodCode.trim() || data.paymentMethodCode.length > 32) {
            throw new BadRequestException('Confirma el cobro y selecciona un medio de pago válido.');
        }
        // Registrar exactamente el importe declarado en el comprobante,
        // incluyendo el precio personalizado que ya permite el Panel Bus.
        if (!data.datafactura?.items?.length) {
            throw new BadRequestException('La venta requiere el detalle del comprobante.');
        }
        const amount = data.datafactura.items.reduce(
            (acc, item) => acc + Number(item.cantidad) * Number(item.precio_unitario), 0,
        ) - Number(data.datafactura.descuento_global ?? 0);
        if (!Number.isFinite(amount) || amount <= 0 ||
            data.datafactura.items.some(item =>
                !Number.isFinite(Number(item.cantidad)) || Number(item.cantidad) <= 0 ||
                !Number.isFinite(Number(item.precio_unitario)) || Number(item.precio_unitario) <= 0)) {
            throw new BadRequestException('El importe del comprobante no es válido.');
        }
        const invoiceTotal = Math.round((amount + Number.EPSILON) * 100) / 100;
        if (invoiceTotal <= 0) throw new BadRequestException('El importe de la venta debe ser mayor a cero.');
        const seatList = parseReservationBusSeatIds(data.seatIds);
        const seatsBilled = data.datafactura.items
            .filter(item => item.name_description === 'SERVICIO DE TRANSPORTE DE PASAJEROS')
            .reduce((acc, item) => acc + item.cantidad, 0);
        if (seatList.length !== seatsBilled) {
            throw new BadRequestException('La cantidad de pasajes del comprobante no coincide con los asientos seleccionados.');
        }
        const hasEncomiendas = Boolean(data.encomiendas?.length);
        const reservationResult = await prisma.$transaction(async (tx) => {
            const busAvailability = await validateAndLockBusSeatReservation(tx, {
                busAvailabilityId: data.busAvailabilityId,
                busId: data.busId,
                routeId: data.idRoute,
                seatIds: seatList,
                companyId: company.companyId,
                allowNoSeats: hasEncomiendas,
            });
            const client = await tx.client.findFirst({
                where: { id: data.id_client, companyTenantId: company.companyId },
                select: { id: true },
            });
            if (!client) throw new BadRequestException('El cliente no pertenece a tu empresa.');
            const totalPrice = invoiceTotal;
            const reservation = await tx.reservationBus.create({
                data: {
                    routeId: busAvailability.routeId!,
                    busId: busAvailability.busId,
                    passengerId: null,
                    passengerclientId: client.id,
                    seatsReserved: seatList.length,
                    totalPrice,
                    // El cobro ya fue confirmado por el cajero autorizado.
                    // Reserva y constancia del cobro se crean EN LA MISMA TRANSACCIÓN.
                    status: 'ACCEPTED',
                    busAvailabilityId: busAvailability.id,
                    reservedSeats: { create: seatList.map((seatId) => ({ seatId })) },
                    payments: {
                        create: {
                            amount: totalPrice,
                            status: 'approved',
                            method: `CAJA:${data.paymentMethodCode.trim()}`,
                        },
                    },
                },
                include: { reservedSeats: true },
            });
            if (data.encomiendas?.length) {
                await tx.encomienda.createMany({
                    data: data.encomiendas.map((item) => ({
                        reservationBusId: reservation.id,
                        recipientName: item.recipient.fullName,
                        recipientPhone: item.recipient.phoneNumber,
                        recipientAddress: item.recipient.address,
                        recipientDocument: item.recipient.identificationDocument,
                        recipientSecretWord: item.recipient.secretWord ?? null,
                        description: item.description,
                        photoUrl: item.photoUrl ?? null,
                        weight: item.weight,
                        length: item.length,
                        width: item.width,
                        height: item.height,
                        totalPrice: item.totalPrice,
                    })),
                });
            }
            return { reservation, busAvailability };
        });
        const { reservation, busAvailability } = reservationResult;

        // Los clientes de caja no son un pasajero User y no pueden ser
        // usados como senderPassengerId de una notificación.
        if (reservation.passengerId) {
            await prisma.notificationCompanyTenant.create({
                data: {
                    title: "Nueva reserva de servicio transporte",
                    body: `Se ha creado una nueva reserva con ID: ${reservation.id}`,
                    typos: TyposNotificationCompanyTenant.Reservation,
                    senderPassengerId: reservation.passengerId,
                },
            }).catch((error: unknown) => console.error("ReservationBus: aviso no enviado", error));
        }

        return { reservation, busAvailability };
    }

}
