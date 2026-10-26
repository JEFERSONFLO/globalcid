import { Injectable } from '@nestjs/common';
import { TripMode } from 'generated/prisma/enums';
import { PrismaRouteRepository } from 'src/infrastructure/persistence/prisma/app/routes/prisma.routes.repository';

@Injectable()
export class RouteUseCase {
    constructor(
        private readonly routeRepository: PrismaRouteRepository,
    ) { }

    async execute(type?: TripMode) {
        return this.routeRepository.findAllRoutes(type);
    }
}