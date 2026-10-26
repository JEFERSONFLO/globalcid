import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { PrismaCashShiftRepository } from 'src/infrastructure/persistence/prisma/panelbus/cash-register/Shift/PrismaCashShift.repository';
import {
  AddCashMovementDto,
  CloseCashShiftDto,
  OpenCashShiftDto,
} from 'src/aplication/dtos/panelbus/cash-register/shift/cash-shift.dto';

@ApiTags('Panel - Bus - Cash Shifts')
@UseGuards(AdmincompanyTenantJwtGuard)
@Controller('cash-shifts')
export class CashShiftController {
  constructor(private readonly repo: PrismaCashShiftRepository) {}

  @Get('current/:cashRegisterId')
  current(@CurrentAdminCompany() account: any, @Param('cashRegisterId') id: string) {
    return this.repo.current(account.id, id);
  }

  @Get('history/:cashRegisterId')
  history(@CurrentAdminCompany() account: any, @Param('cashRegisterId') id: string) {
    return this.repo.history(account.id, id);
  }

  @Post('open')
  open(@CurrentAdminCompany() account: any, @Body() dto: OpenCashShiftDto) {
    return this.repo.open(account.id, dto);
  }

  @Post(':shiftId/movements')
  movement(
    @CurrentAdminCompany() account: any,
    @Param('shiftId') shiftId: string,
    @Body() dto: AddCashMovementDto,
  ) {
    return this.repo.addMovement(account.id, shiftId, dto);
  }

  @Post(':shiftId/close')
  close(
    @CurrentAdminCompany() account: any,
    @Param('shiftId') shiftId: string,
    @Body() dto: CloseCashShiftDto,
  ) {
    return this.repo.close(account.id, shiftId, dto);
  }
}
