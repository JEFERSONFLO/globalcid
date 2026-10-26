import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ChangeTerminalStatusDto, CreateTerminalDto, UpdateTerminalDto } from "src/aplication/dtos/admin/terminal.dto";
import { PanelBusTerminalUseCase } from "src/aplication/use-cases/panelbus/terminal/terminal.use-case";
import { CurrentAdminCompany } from "src/common/decorators/current-admin-company.decorator";
import { AdmincompanyTenantJwtGuard } from "src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard";
import { CompanyTerminalPermissionGuard } from "src/presentation/rest/common/guards/pabelbus/company-terminal-permission.guard";
import { RequirePermission } from "src/presentation/rest/common/decorators/panelbus/require-permission.decorator";


@ApiTags('Panel - Bus - Terminales')
@Controller('company/terminales')
export class PanelBusTerminalController {

  constructor(
    private readonly terminalusecase: PanelBusTerminalUseCase
  ) { }


  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('')
  async terminales(
    @CurrentAdminCompany() admin: any,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('status') status?: string,
  ) {
    return this.terminalusecase.terminales(admin.id, Number(page),
      Number(limit), status);
  }

  @ApiBearerAuth('access-token')
  @RequirePermission('create_terminals')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyTerminalPermissionGuard)
  @Post('')
  async createterminal(@CurrentAdminCompany() admin: any,
    @Body() data: CreateTerminalDto,
  ) {
    return this.terminalusecase.createterminal(admin.id, data);
  }

  @ApiBearerAuth('access-token')
  @RequirePermission('update_terminals')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyTerminalPermissionGuard)
  @Put(':id')
  async updateTerminal(
    @CurrentAdminCompany() admin: any,
    @Param('id') id: string,
    @Body() data: UpdateTerminalDto,
  ) {
    return this.terminalusecase.updateTerminal(admin.id, id, data);
  }
  @ApiBearerAuth('access-token')
  @RequirePermission('update_terminals')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyTerminalPermissionGuard)
  @Patch(':id/status')
  async changeTerminalStatus(
    @CurrentAdminCompany() admin: any,
    @Param('id') id: string,
    @Body() body: ChangeTerminalStatusDto,
  ) {
    return this.terminalusecase.changeStatus(admin.id, id, body.status);
  }

  @ApiBearerAuth('access-token')
  @RequirePermission('delete_terminals')
  @UseGuards(AdmincompanyTenantJwtGuard, CompanyTerminalPermissionGuard)
  @Delete(':id')
  async deleteTerminal(
    @CurrentAdminCompany() admin: any,
    @Param('id') id: string,
  ) {
    return this.terminalusecase.deleteTerminal(admin.id, id);
  }

}