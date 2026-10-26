import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GenerarComprobanteReservaDto } from 'src/aplication/dtos/panelbus/facturacion/factu.dto';
import { ValidateRucDto } from 'src/aplication/dtos/panelbus/facturacion/validate-ruc.dto';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { FacturacionService } from 'src/domain/services/facturacion/facturacion.service';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - NubeFact - Invoice')
@Controller('facturacion')
export class FacturacionController {
    constructor(private readonly facturacionService: FacturacionService) { }
    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post('enviar')
    @ApiOperation({ summary: 'Enviar comprobante electrónico a NubeFact' })
    async enviar(
        @CurrentAdminCompany() admin: any,
        @Body() data: GenerarComprobanteReservaDto) {
        return this.facturacionService.enviarComprobante(admin.id, data);
    }
    @Post('validar-ruc')
    @ApiOperation({ summary: 'Valida un RUC y obtiene datos de la SUNAT' })
    async validarRuc(@Body() dto: ValidateRucDto) {
        return this.facturacionService.validarRuc(dto);
    }
}
