import { Module } from '@nestjs/common';
import { FacturacionService } from '../../../../domain/services/facturacion/facturacion.service';
import { FacturacionController } from 'src/presentation/rest/panelbus/facturacion/facturacion.controller';



@Module({
    controllers: [FacturacionController],
    providers: [FacturacionService],
})
export class PanelBusFacturacionModule { }
