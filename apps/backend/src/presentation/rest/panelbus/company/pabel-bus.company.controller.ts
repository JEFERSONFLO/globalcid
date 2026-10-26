import {
    Body,
    Controller,
    Get,
    Patch,
    Put,
    UploadedFile,
    UseGuards,
    UseInterceptors
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { UpdateCompanyDto } from 'src/aplication/dtos/panelbus/company-tenant/update-company.dto';
import { PabelBusCompanyUseCase } from 'src/aplication/use-cases/panelbus/company/company.use-case';
import { CurrentAdminCompanyUserComun } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyEditGuard } from 'src/presentation/rest/common/guards/pabelbus/company-edit.guard';

@ApiTags('Panel - Bus - Company')
@Controller('company')
export class PabelBusCompanyController {
    constructor(private readonly pabelBusCompanyUseCase: PabelBusCompanyUseCase) { }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('my')
    async mycompany(@CurrentAdminCompanyUserComun() account: any) {
        return this.pabelBusCompanyUseCase.mycompany(account.id);
    }


    @UseGuards(AdmincompanyTenantJwtGuard, CompanyEditGuard)
    @Put('my')
    async updateMyCompany(
        @CurrentAdminCompanyUserComun() account: any,
        @Body() dto: UpdateCompanyDto,
    ) {
        return this.pabelBusCompanyUseCase.updateMyCompany(account.id, dto);
    }
    @UseGuards(AdmincompanyTenantJwtGuard, CompanyEditGuard)
    @Patch('avatar')
    @UseInterceptors(
        FileInterceptor('avatar', {
            dest: './tmp',
            limits: { fileSize: 5 * 1024 * 1024 }
        }),
    )
    async uploadFile(
        @CurrentAdminCompanyUserComun() account: any,
        @UploadedFile() apkfile: Express.Multer.File,
    ) {
        return this.pabelBusCompanyUseCase.uploadFile(account.id, apkfile)
    }
}