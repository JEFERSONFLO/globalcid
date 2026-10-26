import { ApiProperty } from '@nestjs/swagger';
import { ProviderType } from 'generated/prisma/client';
import { IsString, IsOptional, IsEnum } from 'class-validator';

export class CreateCompanyPaymentGatewayDto {


    @ApiProperty({
        description: 'Proveedor de la pasarela de pagos',
        example: 'Stripe',
        enum: ProviderType,
    })
    @IsEnum(ProviderType, { message: 'Provider debe ser Stripe o MercadoPago' })
    provider!: ProviderType;

    @ApiProperty({
        description: 'Clave pública del proveedor',
        example: 'pk_test_1234567890abcdef',
    })
    @IsString()
    publicKey!: string;

    @ApiProperty({
        description: 'Clave secreta del proveedor (se guardará encriptada)',
        example: 'sk_test_abcdef1234567890',
    })
    @IsString()
    secretKey!: string;

    @ApiProperty({
        description: 'Opcional: configuración adicional en formato JSON',
        example: { mode: 'sandbox', currency: 'USD' },
        required: false,
    })
    @IsOptional()
    metadata?: any;
}
