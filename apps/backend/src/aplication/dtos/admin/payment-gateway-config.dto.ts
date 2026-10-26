import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, IsEnum } from 'class-validator';

export enum PaymentType {
    ONE_TIME = 'ONE_TIME',
    SUBSCRIPTION = 'SUBSCRIPTION',
    CONNECT_ACCOUNT = 'CONNECT_ACCOUNT',
    BUSINESS_SUBSCRIPTION = 'BUSINESS_SUBSCRIPTION'
}

export class CreatePaymentGatewayConfigDto {

    @ApiProperty({ description: 'Tipo de pago', enum: PaymentType, default: PaymentType.ONE_TIME })
    @IsEnum(PaymentType)
    type!: PaymentType;

    // Mercado Pago - Producción
    @ApiProperty({ description: 'Access Token de Mercado Pago - Producción' })
    @IsString()
    @IsOptional()
    mpAccessTokenProd!: string;

    @ApiProperty({ description: 'Client ID de Mercado Pago - Producción' })
    @IsString()
    @IsOptional()
    mpClientIdProd!: string;

    @ApiProperty({ description: 'Client Secret de Mercado Pago - Producción' })
    @IsString()
    @IsOptional()
    mpClientSecretProd!: string;

    @ApiProperty({ description: 'Public Key de Mercado Pago - Producción' })
    @IsString()
    @IsOptional()
    mpPublicKeyProd!: string;

    // Mercado Pago - Sandbox
    @ApiProperty({ description: 'Access Token de Mercado Pago - Sandbox' })
    @IsString()
    @IsOptional()
    mpAccessTokenSandbox!: string;

    @ApiProperty({ description: 'Client ID de Mercado Pago - Sandbox' })
    @IsString()
    @IsOptional()
    mpClientIdSandbox!: string;

    @ApiProperty({ description: 'Client Secret de Mercado Pago - Sandbox' })
    @IsString()
    @IsOptional()
    mpClientSecretSandbox!: string;

    @ApiProperty({ description: 'Public Key de Mercado Pago - Sandbox' })
    @IsString()
    @IsOptional()
    mpPublicKeySandbox!: string;

    @ApiProperty({ description: 'Usar sandbox en lugar de producción', default: true, required: false })
    @IsBoolean()
    @IsOptional()
    useSandbox?: boolean;
}
export class UpdatePaymentGatewayConfigDto extends PartialType(CreatePaymentGatewayConfigDto) { }
