import { ApiProperty } from '@nestjs/swagger';
import { BillingMode } from 'generated/prisma/client';
import { IsString, IsOptional, IsUrl, IsIn, IsEnum } from 'class-validator';

export class CreateElectronicBillingDto {
    @ApiProperty({
        example: 'NUBEFACT',
        description: 'Proveedor de facturación electrónica (por defecto NUBEFACT)',
    })
    @IsString()
    provider!: string;

    @ApiProperty({
        example: 'https://api.nubefact.com/api/v1/xxxxxx',
        description: 'URL de la API proporcionada por NubeFact',
    })
    @IsUrl()
    apiUrl!: string;

    @ApiProperty({
        example: '2b3ad03cb0ac4e9c9a71f2e7a915a7ab52e442b7c1234',
        description: 'Token privado del API proporcionado por NubeFact',
    })
    @IsString()
    apiToken!: string;

    @ApiProperty({
        example: BillingMode.DEMO,
        description: 'Modo de operación',
        enum: BillingMode,
    })
    @IsEnum(BillingMode)
    mode!: BillingMode;

    @ApiProperty({
        example: 'F001',
        description: 'Serie por defecto para facturas',
        required: false,
    })
    @IsOptional()
    @IsString()
    defaultSerieFactura?: string;

    @ApiProperty({
        example: 'B001',
        description: 'Serie por defecto para boletas',
        required: false,
    })
    @IsOptional()
    @IsString()
    defaultSerieBoleta?: string;
}
