import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  CreateChoferDto,
  UpdateChoferDto,
} from 'src/aplication/dtos/panelbus/company-tenant/chofer/chofer.dto';
import { DriverBusesUseCase } from 'src/aplication/use-cases/panelbus/drivers/panel-bus.driver.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { RequirePermission } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - Drivers - Buses')
@Controller('company/chofer')
export class DriversBusesController {
  constructor(private readonly driverbusesUseCase: DriverBusesUseCase) { }

  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @RequirePermission('driver.chofer.view')
  @Get('all')
  async choferall(@CurrentAdminCompany() admin: any) {
    return this.driverbusesUseCase.choferall(admin.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @RequirePermission('driver.chofer.create')
  @Post()
  async choferCreate(@CurrentAdminCompany() admin: any, @Body() data: CreateChoferDto) {
    return this.driverbusesUseCase.choferCreate(admin.id, data);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @RequirePermission('driver.chofer.update')
  @Put(':idChofer')
  async choferUpdate(
    @CurrentAdminCompany() admin: any,
    @Body() data: UpdateChoferDto,
    @Param('idChofer') idChofer: string,
  ) {
    return this.driverbusesUseCase.choferUpdate(admin.id, data, idChofer);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @RequirePermission('driver.chofer.changeStatus')
  @Delete('/:idChofer')
  async choferDelete(@CurrentAdminCompany() admin: any, @Param('idChofer') idChofer: string) {
    return this.driverbusesUseCase.choferDelete(admin.id, idChofer);
  }
}
