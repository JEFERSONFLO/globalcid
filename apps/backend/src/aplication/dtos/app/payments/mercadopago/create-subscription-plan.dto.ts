import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber } from 'class-validator';

export class CreateSubscriptionPlanDto {
    @ApiProperty({
        description: 'Código del plan, por ejemplo: "10", "15" o "30"',
        example: '15'
    })
    @IsString()
    planCode!: string;
    @ApiProperty({
        description: 'Nombre del plan, se usará como motivo (reason) en Mercado Pago',
        example: 'Suscripción Mensual'
    })
    @IsString()
    name!: string;

    @ApiProperty({
        description: 'Precio del plan',
        example: 19.99
    })
    @IsNumber()
    price!: number;

    @ApiProperty({
        description: 'Número de viajes permitidos con este plan',
        example: 20
    })
    @IsNumber()
    tripsAllowed!: number;

    @ApiProperty({
        description: 'Descripción opcional del plan',
        required: false,
        example: 'Ideal para usuarios que viajan con frecuencia'
    })
    @IsString()
    description?: string;
}
