import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
    CreateBusDto,
    CreateBusServiceDto,
    EditBusDto,
    ChangeBusStatusDto,
} from 'src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case';
import { BusesUsecase } from 'src/aplication/use-cases/panelbus/buses/buses.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyBusPermissionGuard } from 'src/presentation/rest/common/guards/pabelbus/company-bus-permission.guard';
import { RequirePermission } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';

@ApiTags('Panel - Bus - Buses')
@Controller('company/buses')
export class PanelBusesController {
    constructor(private readonly bususecase: BusesUsecase) { }

    @RequirePermission('view_buses')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Get()
    async listBuses(
        @CurrentAdminCompany() admin: any,
        @Query('routeId') routeId?: string,
        @Query('page') page = '1',
        @Query('limit') limit = '10',
    ) {
        return this.bususecase.listBuses(admin.id, Number(page), Number(limit), routeId);
    }
    @RequirePermission('create_buses')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Post('')
    async createBus(@CurrentAdminCompany() admin: any, @Body() data: CreateBusDto) {
        return this.bususecase.createBus(admin.id, data);
    }
    @RequirePermission('manage_bus_services')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Post('crete/bus/service')
    async createBusService(@CurrentAdminCompany() admin: any, @Body() data: CreateBusServiceDto) {
        return this.bususecase.createBusService(admin.id, data);
    }

    @RequirePermission('update_buses')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Put('edit/bus/:id')
    async editBus(
        @CurrentAdminCompany() admin: any,
        @Param('id') id: string,
        @Body() data: EditBusDto,
    ) {
        return this.bususecase.editBus(admin.id, id, data);
    }

    @RequirePermission('change_status_buses')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Delete('delete/bus/:id')
    async deleteBus(
        @CurrentAdminCompany() admin: any,
        @Param('id') id: string,
    ) {
        return this.bususecase.deleteBus(admin.id, id);
    }

    @RequirePermission('change_status_buses')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Patch('status/:id')
    async setBusStatus(
        @CurrentAdminCompany() admin: any,
        @Param('id') id: string,
        @Body() data: ChangeBusStatusDto,
    ) {
        return this.bususecase.setBusStatus(admin.id, id, data.status);
    }

    @RequirePermission('manage_bus_services')
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard)
    @Delete('delete/bus/service/:serviceId/:busId')
    async deleteBusService(
        @CurrentAdminCompany() admin: any,
        @Param('serviceId') serviceId: string,
        @Param('busId') busId: string,
    ) {
        return this.bususecase.deleteBusService(
            admin.id,
            serviceId,
            busId,
        );
    }


}
