import {
    Body,
    Controller,
    Get,
    Patch,
    Post,
    Put,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { UpdateEmpresaDto } from 'src/aplication/dtos/panelbus/facturador-provisor/emisor/emisor.dto';

import { CreateProvisorDto } from 'src/aplication/dtos/panelbus/facturador-provisor/facturadorprovisor.dto';
import { VoucherDto } from 'src/aplication/dtos/panelbus/facturador-provisor/voucher.dto';
import { FacturadorprovisorUseCase } from 'src/aplication/use-cases/panelbus/facturador-provisor/facturador-provisor.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - Provisor')

@Controller('provisor')
export class ProvisorController {
    constructor(
        private readonly provisorUseCase: FacturadorprovisorUseCase,
    ) { }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post('')
    @ApiOperation({
        summary: 'Crear provisor',
        description: 'Crea un nuevo provisor asociado al admin company autenticado',
    })
    @ApiBody({
        type: CreateProvisorDto,
    })
    @ApiResponse({
        status: 201,
        description: 'Provisor creado correctamente',
    })
    @ApiResponse({
        status: 401,
        description: 'No autorizado',
    })
    async createProvisor(
        @CurrentAdminCompany() account: any,
        @Body() data: CreateProvisorDto,
    ) {

        return this.provisorUseCase.createProvisor(account, data)
    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get()
    async validation(
        @CurrentAdminCompany() account: any,
    ) {
        return this.provisorUseCase.validation(account)
    }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Patch('new/key')
    async newkey(@CurrentAdminCompany() account: any) {
        return this.provisorUseCase.newkey(account)
    }


    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('emisor')
    async emisor(@CurrentAdminCompany() account: any) {
        return this.provisorUseCase.emisor(account)
    }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Put('emisor')
    async updateEmisor(
        @CurrentAdminCompany() account: any,
        @Body() data: UpdateEmpresaDto,
    ) {
        console.log(data)
        return this.provisorUseCase.updateEmisor(account, data)
    }


    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post('issue-voucher')
    async IssueVoucher(
        @CurrentAdminCompany() account: any,
        @Body() data: VoucherDto,
    ) {
        return this.provisorUseCase.IssueVoucher(account, data)
    }

}