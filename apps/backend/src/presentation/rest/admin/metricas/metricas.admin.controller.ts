import {
    Controller,
    Get,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MetricasAdminUseCase } from 'src/aplication/use-cases/admin/Metricas/Metricas.admin.use-case';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

@ApiTags('Panel - Admin - Payment')
@Controller('Metricas/admin')
export class MetricasAdminController {
    constructor(private readonly metricasAdminUseCase: MetricasAdminUseCase) { }
    @AdminAuthorized('view_payments')
    @Get('pagos')
    async obtenerPagos() {
        return await this.metricasAdminUseCase.obtenerPagosRecibidos();
    }

}
