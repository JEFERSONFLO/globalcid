import {
    Body,
    Controller,
    Get,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateElectronicBillingDto } from 'src/aplication/dtos/panelbus/company-tenant/electronic-billing/electronic-billing.dto';
import { ElectronicbillingUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/electronicbilling/electronicbilling.use-case';

import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';


@ApiTags('Panel - Bus - Nubefact - Setup - Invoice')
@ApiBearerAuth()
@Controller('electronicbilling')
export class ElectronicbillingController {
    constructor(private readonly electronicbillingUseCase: ElectronicbillingUseCase) { }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post('/company/billing/setup')
    async billingSetup(
        @CurrentAdminCompany() admin: any,
        @Body() data: CreateElectronicBillingDto
    ) {
        return this.electronicbillingUseCase.billingSetup(admin.id, data)
    }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('/company/billing/info')
    async getBillingInfo(@CurrentAdminCompany() admin: any) {
        return this.electronicbillingUseCase.getBillingInfo(admin.id);
    }
}