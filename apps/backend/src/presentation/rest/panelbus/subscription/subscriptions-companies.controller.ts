import {
    Body,
    Controller,
    Post,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiBody,
    ApiResponse,
    ApiConsumes,
    ApiBearerAuth,
} from '@nestjs/swagger';

import { SubscriptionPlanBusesDto } from 'src/aplication/dtos/BusSubscriptionsPanel/SubscriptionPlanBusesDto';
import { BusSubscriptionsPanelUseCase } from 'src/aplication/use-cases/admin/bussubscriptionspanel/BusSubscriptionsPanel.use-case';

@ApiBearerAuth()
@Controller('subscriptions/companies')
export class CompanySubscriptionsController {
    constructor(
        private readonly busSubscriptionsPanelUseCase: BusSubscriptionsPanelUseCase,
    ) { }

    /**
     * REGISTRO DE EMPRESA + PREAPROBACIÓN DE SUSCRIPCIÓN
     *
     * Este endpoint permite:
     * - Registrar una empresa (independiente o empresa formal)
     * - Asociarla a un modelo de monetización:
     *   - Suscripción (mensual/anual)
     *   - Comisión por operación
     * - Generar una preaprobación de pago (ej. MercadoPago)
     *
     * Retorna un `init_point` para redirigir al checkout.
     */
    @Post('create/preapproval')
    @ApiOperation({
        summary: 'Crear empresa y generar preaprobación de suscripción',
        description:
            'Registra una empresa (independiente o formal) y genera una preaprobación de pago para planes por suscripción o comisiones.',
    })
    @ApiConsumes('application/json')
    @ApiBody({
        type: SubscriptionPlanBusesDto,
        description: 'Datos de la empresa y plan de suscripción/comisión',
    })
    @ApiResponse({
        status: 201,
        description: 'Preaprobación creada correctamente',
        schema: {
            example: {
                init_point: 'https://checkout.mercadopago.com/...',
                message: 'Preaprobación creada exitosamente',
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Datos inválidos o plan no permitido',
    })
    async createPreapproval(@Body() data: SubscriptionPlanBusesDto) {
        const res =
            await this.busSubscriptionsPanelUseCase.createPreapproval(data);

        return {
            init_point: res.init_point,
            message: res.message,
        };
    }

   
}
