// src/payroll/payroll.controller.ts
import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';

import { PayrollService } from 'src/infrastructure/services/payroll/payroll.service';

import { CreatePayoutBatchDto } from 'src/aplication/dtos/drivers/payroll/dto/create-payout.dto';

@ApiTags('Payroll')
@Controller('payroll')
export class PayrollController {
  constructor(private readonly payrollService: PayrollService) {}

  @Post('send')
  @ApiBody({ type: CreatePayoutBatchDto })
  async sendPayroll(@Body() body: CreatePayoutBatchDto) {
    return this.payrollService.sendPayouts(body.transactions);
  }

  @Get('status/:id')
  async getStatus(@Param('id') id: string) {
    return this.payrollService.getPayoutStatus(id);
  }
}