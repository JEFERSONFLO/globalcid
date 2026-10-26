import { BadRequestException, Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AssignPermissionsToRoleDto } from 'src/aplication/dtos/CompanyTenant/access/access.dto';
import { RoleDto } from 'src/aplication/dtos/panelbus/access/role.dto';
import { PanelBusAccessUseCase } from 'src/aplication/use-cases/panelbus/access/panel-bus.access.use-case';

import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyAdminRoleGuard } from 'src/presentation/rest/common/guards/pabelbus/company-admin-role.guard';
@ApiTags('Panel - Bus - Permission - Access')
@ApiBearerAuth()
@Controller('company/access')
export class AccessController {
    constructor(private readonly accessUseCase: PanelBusAccessUseCase) { }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('my-access/my')
    async myAccess(@CurrentAdminCompany() companyUser: any) {
        console.log('datos', companyUser.id);
        return this.accessUseCase.myAccess(companyUser.id);
    }
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyAdminRoleGuard)
    @Get('roles/all')
    async roles(@CurrentAdminCompany() companyUser: any,
        @Query('page') page = '1',
        @Query('limit') limit = '10') {
        const pagination = this.pagination(page, limit);
        return this.accessUseCase.roles(companyUser.id, pagination.page, pagination.limit);
    }
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyAdminRoleGuard)
    @Post('create/rol')
    async createRole(@CurrentAdminCompany() companyUser: any,
        @Body() body: RoleDto
    ) {
        return this.accessUseCase.createRole(companyUser.id, body)
    }

    @UseGuards(AdmincompanyTenantJwtGuard, CompanyAdminRoleGuard)
    @Get('permissions/all')
    async permissions(@CurrentAdminCompany() companyUser: any,
        @Query('page') page = '1',
        @Query('limit') limit = '100'
    ) {
        const pagination = this.pagination(page, limit);
        return this.accessUseCase.permissions(companyUser.id, pagination.page, pagination.limit);
    }


    @UseGuards(AdmincompanyTenantJwtGuard, CompanyAdminRoleGuard)
    @Post('role/assign-permission')
    async assignPermission(@CurrentAdminCompany() companyUser: any, @Body() body: AssignPermissionsToRoleDto) {
        return this.accessUseCase.assignPermissionToRole(companyUser.id, body);
    }

    private pagination(rawPage: string, rawLimit: string) {
        const page = Number(rawPage);
        const limit = Number(rawLimit);
        if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 500) {
            throw new BadRequestException('Paginación inválida: page >= 1 y limit entre 1 y 500');
        }
        return { page, limit };
    }

    @UseGuards(AdmincompanyTenantJwtGuard, CompanyAdminRoleGuard)
    @Post('roles/toggle/status')
    async roledetele(
        @CurrentAdminCompany() companyUser: any,
        @Query('id') id: string,
    ) {
        return this.accessUseCase.roledetele(companyUser.id, id);
    }

}
