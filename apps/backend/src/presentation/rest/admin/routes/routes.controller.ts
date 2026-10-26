import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { TripMode }from 'generated/prisma/client';
import { CreateRoutes } from 'src/aplication/dtos/admin/routes/routes.dto';
import { createTypeRoutes } from 'src/aplication/dtos/admin/routes/types/routes.type.dto';
import { RoutesUseCase } from 'src/aplication/use-cases/admin/routes/routes.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';
/* CurrentAdmin */
@ApiTags('Panel - Admin - Routes')
@Controller('Routes')
export class RoutesController {
    constructor(private readonly routesUseCase: RoutesUseCase) { }
    /*  @ApiBearerAuth('access-token')
       @UseGuards(JwtGuard) */
    @ApiOperation({
        summary: 'Lista Todas las rutas disponibles.',
        description:
            'Lista todas las rutas disponibles creadas por el administrador.',
    })
    @AdminAuthorized('view_routes')
    @Get('all')
    async findAll(@Query('type') type?: TripMode) {
        return this.routesUseCase.execute(type);
    }

    @ApiBearerAuth('access-token')
    @AdminAuthorized('create_routes')
    @ApiOperation({
        summary: 'crea tipos de rutas',
        description: 'Creación de tipos de rutas desde el administrador',
    })
    @Post('create/type')
    async createTypeRoute(
        @Body() data: createTypeRoutes,
        @CurrentAdmin() accountId: any,
    ) {
        return await this.routesUseCase.createTypeRoutes(data);
    }
    @ApiBearerAuth('access-token')
    @AdminAuthorized('create_routes')
    @ApiOperation({
        summary: 'crea rutas',
        description: 'Creación de rutas desde el administrador',
    })
    @Post('create')
    async create(@Body() data: CreateRoutes, @CurrentAdmin() accountId: any) {
        return await this.routesUseCase.create(data);
    }
    @ApiBearerAuth('access-token')
    @AdminAuthorized('delete_routes')
    @ApiOperation({
        summary: 'eliminar rutas',
        description: 'Eliminar rutas por sus Id',
    })
    @Delete(':idRoute')
    async delete(@Param('idRoute') idRoute: string) {
        return await this.routesUseCase.delete(idRoute);
    }
}
