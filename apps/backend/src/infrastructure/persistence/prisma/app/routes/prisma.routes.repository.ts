import { Injectable } from "@nestjs/common";
import { TripMode } from "generated/prisma/enums";
import { prisma } from "src/lib/prisma";

@Injectable()
export class PrismaRouteRepository {
    async findAllRoutes(type?: TripMode) {
        const routes = await prisma.route.findMany({
            where: {
                active: true,
                ...(type
                    ? {
                        OR: [{ tripMode: type }, { tripMode: 'BOTH' }, { allowBoth: true }],
                    }
                    : {}),
            },
            select: {
                id: true,
                name: true,
                origin: true,
                destination: true,
                active: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return routes.map((route) => ({
            ...route,
            createdAt: route.createdAt.toISOString(),
            updatedAt: route.updatedAt.toISOString(),
        }));
    }
}
