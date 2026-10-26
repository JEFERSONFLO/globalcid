import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CashDTO } from "src/aplication/dtos/panelbus/cash-register/cash/cash-create.dto";
import { ChastUpdateDTO } from "src/aplication/dtos/panelbus/cash-register/cash/cash-update.dto";
import { CashUseCase } from "src/aplication/use-cases/panelbus/CashRegister/Cash/Cash.use-case";
import { CurrentAdminCompany } from "src/common/decorators/current-admin-company.decorator";
import { AdmincompanyTenantJwtGuard } from "src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard";


@ApiTags('Panel - Bus - Cashier')
@Controller('cash')
export class CashController {

    constructor(
        private readonly cashusecase: CashUseCase
    ) {

    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('my/cashiers')
    async myCashiers(
        @CurrentAdminCompany() account: any,

    ) {
        return this.cashusecase.myCashiers(account.id)
    }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('all')
    async all(
        @CurrentAdminCompany() account: any,
        @Query('page') page = '1',
        @Query('limit') limit = '10'
    ) {
        return this.cashusecase.all(account.id, Number(page),
            Number(limit))
    }


    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post('create')
    async create(
        @CurrentAdminCompany() account: any,
        @Body() data: CashDTO
    ) {
        return this.cashusecase.create(account.id, data)
    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Put('update/:id')
    async update(
        @Param('id') id: string,
        @CurrentAdminCompany() account: any,
        @Body() data: ChastUpdateDTO) {

        return this.cashusecase.update(id, account.id, data)
    }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Delete('delete/:id')
    async delete(@Param('id') id: string, @CurrentAdminCompany() account: any) {
        return this.cashusecase.delete(id, account.id)
    }
}