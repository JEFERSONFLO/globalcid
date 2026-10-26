import {Module } from '@nestjs/common';
import { IndependentController } from './independent.controller';
import { IndependentUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/independent/independent.use-case';
import { PrismaIndependentRepository } from 'src/infrastructure/persistence/prisma/panelbus/company-tenant/independent/independent.repository';
@Module({

    controllers:[IndependentController],
    providers:[IndependentUseCase,PrismaIndependentRepository],
    exports:[IndependentUseCase]
})
export class PanelBusIndependentModule{}