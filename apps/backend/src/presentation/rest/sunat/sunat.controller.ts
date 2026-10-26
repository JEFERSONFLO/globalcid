import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { SunatSearchClientDto } from "src/aplication/dtos/sunat/sunat.dto";
import { SunatUseCase } from "src/aplication/use-cases/sunat/sunat.use-case";
import { CurrentAdminCompany } from "src/common/decorators/current-admin-company.decorator";
import { AdmincompanyTenantJwtGuard } from "src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard";

@ApiTags('SUNAT')
@Controller('sunat')
export class SunatController {

    constructor(
        private readonly sunatUseCase: SunatUseCase
    ) { }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post('search/client')
    async searchClient(@CurrentAdminCompany() account: any,
        @Body() data: SunatSearchClientDto) {
        return this.sunatUseCase.searchClient(account.id,data)
    }



}