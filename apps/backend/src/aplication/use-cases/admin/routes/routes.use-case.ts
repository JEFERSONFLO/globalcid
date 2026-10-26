import { Injectable } from "@nestjs/common";
import { TripMode }  from 'generated/prisma/client';
import { CreateRoutes } from "src/aplication/dtos/admin/routes/routes.dto";
import { createTypeRoutes } from "src/aplication/dtos/admin/routes/types/routes.type.dto";
import { PrismaRoutesRepository } from "src/infrastructure/persistence/prisma/admin/routes/routes.repository";
@Injectable()
export class RoutesUseCase {
    constructor(private readonly RoutesRepository: PrismaRoutesRepository) { }

    async execute(type?: TripMode): Promise<any> {
        return this.RoutesRepository.findAllRoutes(type);
    }

    async create(data: CreateRoutes): Promise<any> {
        return this.RoutesRepository.create(data)
    }
    async delete(idRoute: string): Promise<any> {
        return this.RoutesRepository.delete(idRoute);
    }
    async createTypeRoutes(data: createTypeRoutes) {
        return this.RoutesRepository.createTypeRoutes(data)
    }
}