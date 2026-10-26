import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import { NotificationsCompanyTenantUseCase } from 'src/aplication/use-cases/panelbus/notificationsCompanyTenant/notificationsCompanyTenant.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - Notifications')
@Controller('notificationsCompanyTenant')
export class NotificationsCompanyTenantController {
  constructor(
    private readonly notificationsCompanyTenantUseCase: NotificationsCompanyTenantUseCase,
  ) { }
  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('/all')
  async findAll(@CurrentAdminCompany() admin: any) {
    return this.notificationsCompanyTenantUseCase.execute(admin.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @ApiParam({ name: 'id', type: String, description: 'ID de la notificación' })
  @Post('/read/:id')
  async read(@Param('id') id: string, @CurrentAdminCompany() admin: any) {
    return this.notificationsCompanyTenantUseCase.read(admin.id, id);
  }
}
