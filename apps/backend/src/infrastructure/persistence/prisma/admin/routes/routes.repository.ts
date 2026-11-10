import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { TripMode } from 'generated/prisma/client';
import { CreateRoutes } from 'src/aplication/dtos/admin/routes/routes.dto';
import { createTypeRoutes } from 'src/aplication/dtos/admin/routes/types/routes.type.dto';
import { RoutesRepository } from 'src/domain/repositories/admin/routes/routes.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaRoutesRepository implements RoutesRepository {

    async findAllRoutes(type?: TripMode) {
        const routes = await prisma.route.findMany({
            where: {
                active: true,
                ...(type
                    ? {
                        OR: [
                            { tripMode: type },
                            { tripMode: 'BOTH' },
                            { allowBoth: true },
                        ],
                    }
                    : {}),
            },
            include: {
                _count: {
                    select: {
                        buses: true,
                    },
                },
            },
        });

        return routes.map(({ _count, ...route }) => ({
            ...route,
            busCount: _count.buses,
        }));
    }

    async create(data: CreateRoutes): Promise<any> {
        // Validaciones básicas
        if (!data.name?.trim()) {
            throw new BadRequestException('El nombre de la ruta es obligatorio.');
        }

        if (!data.origin?.trim() || !data.destination?.trim()) {
            throw new BadRequestException('Origen y destino son obligatorios.');
        }

        if (data.origin.trim().toLowerCase() === data.destination.trim().toLowerCase()) {
            throw new BadRequestException('El origen y el destino no pueden ser iguales.');
        }

        // Validación de duplicado
        const existing = await prisma.route.findFirst({
            where: {
                name: data.name.trim(),
                origin: data.origin.trim(),
                destination: data.destination.trim(),
            },
        });

        if (existing) {
            throw new BadRequestException('Ya existe una ruta con el mismo nombre, origen y destino.');
        }

        // Crear la ruta
        const createRoute = await prisma.route.create({
            data: {
                name: data.name.trim(),
                origin: data.origin.trim(),
                destination: data.destination.trim(),
            },
        });

        // Agregar tipos de transporte (RouteType)
        if (data.routeTypes?.length) {
            await prisma.routeRouteType.createMany({
                data: data.routeTypes.map((type) => ({
                    routeId: createRoute.id,
                    type,
                })),
            });
        }

        // Agregar tipos de programación (ScheduleType)
        if (data.scheduleTypes?.length) {
            await prisma.routeScheduleType.createMany({
                data: data.scheduleTypes.map((scheduleType) => ({
                    routeId: createRoute.id,
                    scheduleType,
                })),
            });
        }

        return {
            ...createRoute,
            routeTypes: data.routeTypes,
            scheduleTypes: data.scheduleTypes,
        };
    }





    async createTypeRoutes(data: createTypeRoutes): Promise<any> {
        const route = await prisma.route.findFirst({
            where: { id: data.idRoute }
        })

        if (!route) {
            throw new BadRequestException('la ruta no existe ')
        }

        await prisma.routeRouteType.create({
            data: {
                routeId: data.idRoute,
                type: data.type
            }
        })

        return
    }





    async delete(idRoute: string): Promise<any> {
        const route = await prisma.route.findUnique({ where: { id: idRoute } });
        if (!route) throw new NotFoundException('Ruta no encontrada');

        return prisma.route.delete({ where: { id: idRoute } });
    }



}
