import { ApiProperty } from '@nestjs/swagger';
import { CompanyType }  from 'generated/prisma/client';
import { IsNumber, IsString, IsUUID, IsOptional, IsBoolean, IsEmail, IsEnum } from 'class-validator';

export class SubscriptionPlanBusesDto {
    @ApiProperty({
        description: 'Email oficial de la empresa',
        example: 'empresa@miempresa.com'
    })
    @IsString()
    @IsEmail()
    company_email!: string;


    @ApiProperty({
        description: 'Email principal del usuario',
        example: 'ana.garcia@miempresa.com'
    })
    @IsString()
    @IsEmail()
    user_email!: string;


    @ApiProperty({
        description: 'Email del usuario que realiza el pago',
        example: 'test_user_6964124781888157404@testuser.com'
    })
    @IsString()
    @IsEmail()
    payer_email!: string;


    @ApiProperty({
        description: 'ID de la suscripción',
        example: '123e4567-e89b-12d3-a456-426614174000'
    })
    @IsString()
    subscriptionId!: string;

    @ApiProperty({
        description: 'Nombre de la empresa',
        example: 'Mi Empresa S.A.'
    })
    @IsString()
    company_name!: string;

    @ApiProperty({
        description: 'RUC o NIT de la empresa',
        example: '20123456789'
    })
    @IsString()
    ruc_nit!: string;

    @ApiProperty({
        description: 'Teléfono de contacto de la empresa',
        example: '+51 987654321'
    })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty({
        description: 'Dirección de la empresa',
        example: 'Av. Siempre Viva 123'
    })
    @IsString()
    address!: string;

    @ApiProperty({
        description: 'Persona de contacto en la empresa',
        example: 'Juan Pérez'
    })
    @IsString()
    contact_person!: string;


    @ApiProperty({
        description: 'Nombre completo del usuario principal',
        example: 'Ana García López'
    })
    @IsString()
    user_name!: string;



    @ApiProperty({
        description: 'Teléfono personal del usuario',
        example: '+51 987654322'
    })
    @IsString()
    user_phone!: string;

    @ApiProperty({
        description: 'Indica si se usa el mismo correo para todas las notificaciones',
        example: true
    })
    @IsBoolean()
    use_same_email!: boolean;
    @ApiProperty({
        example: CompanyType.EMPRESA,
        enum: CompanyType,
        description: 'Tipo de empresa: EMPRESA o INDEPENDIENTE',
    })
    @IsEnum(CompanyType)
    type!: CompanyType;
}