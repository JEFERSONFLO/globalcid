import { Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AssignmentUseCase } from 'src/aplication/use-cases/panelbus/CashRegister/Assignment/Assignment.use-case';

import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - Assignments - Cashier')
@Controller('assignment-users')
export class AssignmentController {
  constructor(private readonly assignmentusecase: AssignmentUseCase) { }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('assignment-all')
  async assignmentAll(@CurrentAdminCompany() account: any) {
    return this.assignmentusecase.assignmentAll(account.id);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('assignment-by-id/:id')
  async assignmentById(@CurrentAdminCompany() account: any, @Param('id') id: string) {
    return this.assignmentusecase.assignmentById(id, account.id);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('assignment-terminal/:userId/:terminalId')
  async assignmentTerminal(
    @CurrentAdminCompany() account: any,
    @Param('userId') userId: string,
    @Param('terminalId') terminalId: string,
  ) {
    return this.assignmentusecase.assignmentTerminal(userId, terminalId, account.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Put('assignment-terminal/:id/:userId/:terminalId/update')
  async updateassignmentTerminal(
    @CurrentAdminCompany() account: any,
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Param('terminalId') terminalId: string,
  ) {
    return this.assignmentusecase.updateassignmentTerminal(id, userId, terminalId, account.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Put('assignment-cash/:id/:userId/:cashId')
  async assignmentCash(
    @CurrentAdminCompany() account: any,
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Param('cashId') cashId: string,
  ) {
    return this.assignmentusecase.assignmentCash(id, userId, cashId, account.id);
  }
}
