import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateAvailable, UpdateAvailable } from 'src/aplication/dtos/admin/bus-availability.dto';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';
import { matchesRouteTerminal } from 'src/utils/terminal-location-match';

@Injectable()
export class PrismaBusesAvailableRepository {
    async busreservationavailable(adminId: string, page: number, limit: number) {
        const admin = await AccountCompany(adminId);

        const skip = (page - 1) * limit;

        const [data, total] = await Promise.all([
            prisma.busAvailability.findMany({
                where: { companyTenantId: admin.company.id },
                select: {
                    id: true,
                    bus: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    status: true,
                    startDate: true,
                    endDate: true,
                    departureTime: true,
                    durationMinutes: true,
                    arrivalTime: true,
                    available: true,
                    price: true,
                    departureTerminal: {
                        select: {
                            id: true,
                            name: true,
                            address: true,
                        },
                    },
                    arrivalTerminal: {
                        select: {
                            id: true,
                            name: true,
                            address: true,
                        },
                    },
                    ruta: {
                        select: {
                            id: true,
                            name: true,
                            origin: true,
                            destination: true,
                            destinationLat: true,
                            destinationLng: true,
                            originLat: true,
                            originLng: true
                        }
                    }
                },
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            prisma.busAvailability.count({
                where: { companyTenantId: admin.company.id },
            }),
        ]);
        return {
            data,
            meta: {
                total,
                page,
                limit,
                lastPage: Math.ceil(total / limit),
            },
        };
    }

    private async requireActiveTerminals(companyId: string, ids: (string | undefined)[]) {
        const uniqueIds = [...new Set(ids.filter((id): id is string => Boolean(id)))];
        if (!uniqueIds.length) return;
        const count = await prisma.terminal.count({
            where: { id: { in: uniqueIds }, companyTenantId: companyId, status: 'ACTIVE' },
        });
        if (count !== uniqueIds.length) {
            throw new BadRequestException('Solo se pueden utilizar terminales activas de la empresa.');
        }
    }

    /**
     * Enforces the route endpoints at the API boundary. The terminal must be
     * active, belong to the company and carry enough geographical metadata
     * (province/city/district) to verify its location. A department alone is
     * intentionally insufficient; it would confuse Pisco with Ica.
     */
    private async requireTerminalsMatchRoute(
        companyId: string,
        routeId: string,
        departureTerminalId: string,
        arrivalTerminalId: string,
    ) {
        if (!departureTerminalId || !arrivalTerminalId || departureTerminalId === arrivalTerminalId) {
            throw new BadRequestException('Selecciona dos terminales distintas para salida y llegada.');
        }
        const [route, terminals] = await Promise.all([
            prisma.route.findFirst({
                where: { id: routeId },
                select: { origin: true, destination: true },
            }),
            prisma.terminal.findMany({
                where: {
                    id: { in: [departureTerminalId, arrivalTerminalId] },
                    companyTenantId: companyId,
                    status: 'ACTIVE',
                },
            }),
        ]);
        if (!route || terminals.length !== 2) {
            throw new BadRequestException('No se encontraron la ruta o las terminales activas de la empresa.');
        }
        const departure = terminals.find((terminal) => terminal.id === departureTerminalId);
        const arrival = terminals.find((terminal) => terminal.id === arrivalTerminalId);
        if (!departure || !matchesRouteTerminal(departure, route.origin)) {
            throw new BadRequestException(
                `La terminal de salida no corresponde al origen ${route.origin}. Verifica la provincia/ciudad en la terminal.`,
            );
        }
        if (!arrival || !matchesRouteTerminal(arrival, route.destination)) {
            throw new BadRequestException(
                `La terminal de llegada no corresponde al destino ${route.destination}. Verifica la provincia/ciudad en la terminal.`,
            );
        }
    }

    /** Evita crear o mover horarios hacia buses no operativos o de otra empresa. */
    private async requireActiveBusAndRoute(companyId: string, busId: string, routeId: string) {
        const bus = await prisma.bus.findFirst({
            where: { id: busId, companyId, status: 'ACTIVE' },
            select: { id: true },
        });
        if (!bus) {
            throw new BadRequestException('Solo se pueden programar buses ACTIVE de la empresa.');
        }
        const route = await prisma.route.findFirst({
            where: {
                id: routeId,
                active: true,
                OR: [{ tripMode: 'RESERVED' }, { tripMode: 'BOTH' }, { allowBoth: true }],
            },
            select: { id: true },
        });
        if (!route) {
            throw new BadRequestException('La ruta no esta activa o no permite viajes reservados.');
        }
    }

    async busrecreateservationavailable(adminId: string, data: CreateAvailable) {
        const admin = await AccountCompany(adminId);
        await this.requireActiveTerminals(admin.company.id, [
            data.departureTerminalId, data.arrivalTerminalId,
        ]);
        await this.requireActiveBusAndRoute(admin.company.id, data.busId, data.routeId);
        await this.requireTerminalsMatchRoute(
            admin.company.id, data.routeId, data.departureTerminalId, data.arrivalTerminalId,
        );
        const busavailability = await prisma.busAvailability.create({
            data: {
                busId: data.busId,
                startDate: data.startDate,
                endDate: data.endDate,
                departureTime: data.departureTime,
                durationMinutes: data.durationMinutes,
                arrivalTime: data.arrivalTime,
                departureTerminalId: data.departureTerminalId,
                arrivalTerminalId: data.arrivalTerminalId,
                routeId:data.routeId,
                price: data.price,
                available: true,
                companyTenantId: admin.company.id,
            },
        });

        return busavailability;
    }

    async busreditteservationavailable(
        adminId: string,
        data: UpdateAvailable,
        id: string,
    ) {
        const admin = await AccountCompany(adminId);
        const current = await prisma.busAvailability.findFirst({
            where: { id, companyTenantId: admin.company.id },
            select: {
                busId: true, routeId: true,
                departureTerminalId: true, arrivalTerminalId: true,
            },
        });
        if (!current) throw new NotFoundException('Programacion no encontrada en tu empresa.');
        const busId = data.busId ?? current.busId;
        const routeId = data.routeId ?? current.routeId;
        if (!routeId) throw new BadRequestException('La ruta es obligatoria.');
        await this.requireActiveBusAndRoute(admin.company.id, busId, routeId);
        if (data.busId !== undefined && data.busId !== current.busId ||
            data.routeId !== undefined && data.routeId !== current.routeId) {
            const count = await prisma.reservationBus.count({
                where: {
                    busAvailabilityId: id,
                    status: { in: ['PENDING', 'ACCEPTED'] },
                    used: { in: ['ACTIVE', 'UNUSED'] },
                },
            });
            if (count > 0) throw new ConflictException('No puedes cambiar el bus o la ruta con reservas vigentes.');
        }
        const departureTerminalId = data.departureTerminalId ?? current.departureTerminalId;
        const arrivalTerminalId = data.arrivalTerminalId ?? current.arrivalTerminalId;
        // El esquema permite terminales null en disponibilidades antiguas.
        // Validar antes de pasarlas a métodos que requieren IDs string.
        if (!departureTerminalId || !arrivalTerminalId) {
            throw new BadRequestException('Selecciona una terminal de salida y una de llegada válidas antes de actualizar la disponibilidad.');
        }
        await this.requireActiveTerminals(admin.company.id, [
            departureTerminalId, arrivalTerminalId,
        ]);
        // Price/date-only edits also receive the same destination validation;
        // inconsistent legacy records must be corrected rather than reused.
        await this.requireTerminalsMatchRoute(
            admin.company.id, routeId, departureTerminalId, arrivalTerminalId,
        );
        const update = await prisma.busAvailability.update({
            where: { id, companyTenantId: admin.company.id },
            data: {
                ...data,
            },
        });
        return update;
    }


    async busrdeleteteservationavailable(adminId: string, id: string) {
        const admin = await AccountCompany(adminId);

        const availability = await prisma.busAvailability.findUnique({
            where: {
                id,
                companyTenantId: admin.company.id,
            },
            select: {
                status: true,
            },
        });

        if (!availability) {
            throw new NotFoundException("Disponibilidad no encontrada");
        }

        const newStatus = !availability.status;

        await prisma.busAvailability.update({
            where: { id },
            data: {
                status: newStatus,
            },
        });

        return {
            success: true,
            message: `Disponibilidad ${newStatus ? "activada" : "desactivada"} correctamente.`,
        };
    }


}
