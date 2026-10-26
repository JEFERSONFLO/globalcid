import {
    Controller,
    Get,
    Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TripMode } from 'generated/prisma/enums';
import { RouteUseCase } from 'src/aplication/use-cases/app/routes/route.use-case';
@ApiTags('Aplication - Routes')
@Controller('app/route')
export class RouteController {
    constructor(private readonly routeUseCase: RouteUseCase) { }

    @ApiOperation({
        summary: 'Lista Todas las rutas disponibles.',
        description:
            'Lista todas las rutas disponibles creadas por el administrador.',
    })

    @Get('all')
    async findAll(@Query('type') type?: TripMode) {
        return this.routeUseCase.execute(type);
    }
}