import {
    Body,
    Controller,
    Get,
    Param,
    Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ProviderType } from 'generated/prisma/client';
import { CreateCompanyPaymentGatewayDto } from 'src/aplication/dtos/panelbus/company-payment-gateway/company-payment-gateway.dto';
import { CompanyPaymentGatewayUseCase } from 'src/aplication/use-cases/panelbus/CompanyPaymentGateway/CompanyPaymentGateway.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - Payment - GateWay')
@ApiBearerAuth()
@Controller('CompanyPaymentGateway')
export class CompanyPaymentGatewayController {
    constructor(private readonly companyPaymentGatewayUseCase: CompanyPaymentGatewayUseCase) { }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post()
    async create(
        @CurrentAdminCompany() admin: any,
        @Body() data: CreateCompanyPaymentGatewayDto) {
        return this.companyPaymentGatewayUseCase.createGateway(admin.id, data);
    }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get()
    async findByCompany(
        @CurrentAdminCompany() admin: any,
        @Query('provider') provider?: ProviderType,
    ) {
        return this.companyPaymentGatewayUseCase.getCompanyGateways(admin.id, provider);
    }

}