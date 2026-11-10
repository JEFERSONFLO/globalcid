import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreateManyRouteDto, CreateRouteDto } from 'src/aplication/dtos/admin/route.dto';
import { TripMode } from 'generated/prisma/client';
import { AdminUseCase } from 'src/aplication/use-cases/admin/admin/admin.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

// DTOs

export interface UpdateRouteDto {
  name?: string;
  origin?: string;
  originLat?: number;
  originLng?: number;
  destination?: string;
  destinationLat?: number;
  destinationLng?: number;
  distanceKm?: number;
  estimatedTime?: number;
  costPerSeat?: number;
  active?: boolean;
  tripMode?: TripMode;
}

export interface ToggleRouteStatusDto {
  active: boolean;
}

@ApiBearerAuth()
@ApiTags('Panel - Admin - Dashboard')
@Controller('admin')
export class DashboardAdminController {
  constructor(private readonly adminUseCase: AdminUseCase) { }

  @AdminAuthorized('create_routes')
  @ApiBody({ type: CreateManyRouteDto })
  @Post('route')
  async createRoute(@CurrentAdmin() admin: any, @Body() dto: CreateManyRouteDto) {
    return this.adminUseCase.createRoute(dto);
  }

  // Actualizar ruta
  @ApiBearerAuth('access-token')
  @AdminAuthorized('update_routes')
  @Patch('route/:id')
  async updateRoute(
    @CurrentAdmin() admin: any,
    @Param('id') id: string,
    @Body() dto: UpdateRouteDto,
  ) {
    return this.adminUseCase.updateRoute(id, dto);
  }

  // Activar / Desactivar ruta
  @ApiBearerAuth('access-token')
  @AdminAuthorized('update_routes')
  @Patch('route/:id/status')
  async toggleRouteStatus(
    @CurrentAdmin() admin: any,
    @Param('id') id: string,
    @Body() dto: ToggleRouteStatusDto,
  ) {
    return this.adminUseCase.toggleRouteStatus(id, dto);
  }

  @ApiBearerAuth('access-token')
  @AdminAuthorized('view_routes')
  @Get('route/all')
  async allRoutes(@CurrentAdmin() admin: any,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
    @Query('origin') origin?: string,
    @Query('destination') destination?: string,
    @Query('tripMode') tripMode?: TripMode,
    @Query('hasDriver') hasDriver?: string) {
    return this.adminUseCase.allRoutes(admin.id, Number(page),
      Number(limit), { search, origin, destination, tripMode, hasDriver: hasDriver === 'true' });
  }
  /* Conductores Recientes */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('view_dashboard')
  @Get('driver/recent')
  async recentDrivers(@CurrentAdmin() admin: any) {
    return this.adminUseCase.recentDrivers(admin.id);
  }
  /* Estadisticas de Conductores por Estado */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('view_analytics')
  @Get('driver/status/chart')
  async charDriverStatus(@CurrentAdmin() admin: any) {
    return this.adminUseCase.charDriverStatus(admin.id);
  }
  /* Crear tarea  */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('manage_dashboard_tasks')
  @Post('task')
  async createTask(@CurrentAdmin() admin: any, @Body('title') title: string) {
    return this.adminUseCase.createTask(admin.id, title);
  }

  @ApiBearerAuth('access-token')
  @AdminAuthorized('manage_dashboard_tasks')
  @Delete('task/:id')
  async deleteTask(@CurrentAdmin() admin: any, @Param('id') id: string) {
    return this.adminUseCase.deleteTask(admin.id, id);
  }
  @ApiBearerAuth('access-token')
  @AdminAuthorized('view_dashboard')
  @Get('task/all')
  async allTasks(@CurrentAdmin() admin: any) {
    return this.adminUseCase.allTasks(admin.id);
  }
  /* Marcar tarea como completada */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('manage_dashboard_tasks')
  @Patch('task/:id')
  async toggleTaskStatus(
    @CurrentAdmin() admin: any,
    @Param('id') id: string,
    @Body('completed') completed: boolean,
  ) {
    return this.adminUseCase.toggleTaskStatus(admin.id, id, completed);
  }
  /* Crear acceso rápido */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('manage_quick_access')
  @Post('quick-access')
  async createQuickAccess(
    @CurrentAdmin() admin: any,
    @Body()
    body: {
      key: string;
      label: string;
      icon?: string;
      path: string;
      description?: string;
      order?: number;
    },
  ) {
    return this.adminUseCase.createQuickAccess(admin.id, body);
  }

  /* Eliminar acceso rápido */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('manage_quick_access')
  @Delete('quick-access/:id')
  async deleteQuickAccess(@CurrentAdmin() admin: any, @Param('id') id: string) {
    return this.adminUseCase.deleteQuickAccess(admin.id, id);
  }

  /* Obtener todos los accesos rápidos del usuario */
  @ApiBearerAuth('access-token')
  @AdminAuthorized('view_dashboard')
  @Get('quick-access/all')
  async getAllQuickAccess(@CurrentAdmin() admin: any) {
    return this.adminUseCase.getAllQuickAccess(admin.id);
  }

  @ApiBearerAuth('access-token')
  @AdminAuthorized('view_analytics')
  @Get('users/count/type/all')
  async getAllUserTypes(@CurrentAdmin() admin: any) {
    return this.adminUseCase.getAllUserTypes(admin.id);
  }

  /* charts de usuarios pasajeros conductores  viajes y viajes completados */


  @AdminAuthorized('view_analytics')
  @Get('charts/users/count/')
  async getcharts(@CurrentAdmin() admin: any) {
    return this.adminUseCase.getcharts(admin.id);
  }
}
