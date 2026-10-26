import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    Matches,
    MaxLength,
} from 'class-validator';

export class UpdateCompanyDtoAdm {
    @ApiProperty({
        description: 'Nombre comercial de la empresa',
        type: String,
        example: 'Transporte Andino S.A.C.',
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    name!: string;

    @ApiPropertyOptional({
        description: 'Razón social registrada',
        type: String,
        example: 'Transporte Andino Sociedad Anónima Cerrada',
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    legalName?: string | null;

    @ApiPropertyOptional({
        description: 'Número de RUC (11 dígitos)',
        type: String,
        example: '20481234567',
    })
    @IsOptional()
    @Matches(/^\d{11}$/, { message: 'El RUC debe tener 11 dígitos numéricos' })
    ruc?: string | null;

    @ApiPropertyOptional({
        description: 'Correo electrónico principal',
        type: String,
        example: 'contacto@transporteandino.com',
    })
    @IsOptional()
    @IsEmail()
    @MaxLength(150)
    email?: string | null;

    @ApiPropertyOptional({
        description: 'Teléfono principal de contacto',
        type: String,
        example: '+51 987654321',
    })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    phone?: string | null;

    @ApiPropertyOptional({
        description: 'Dirección física de la empresa',
        type: String,
        example: 'Av. Arequipa 1234, Lima, Perú',
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?: string | null;

    @ApiPropertyOptional({
        description: 'Sitio web oficial de la empresa',
        type: String,
        example: 'https://www.transporteandino.com',
    })
    @IsOptional()
    @IsUrl()
    @MaxLength(255)
    website?: string | null;
    @ApiPropertyOptional({
        description: 'Correo electrónico de soporte',
        type: String,
        example: 'soporte@transporteandino.com',
    })
    @IsOptional()
    @IsEmail()
    @MaxLength(150)
    supportEmail?: string | null;

    @ApiPropertyOptional({
        description: 'Teléfono de soporte o atención al cliente',
        type: String,
        example: '+51 912345678',
    })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    supportPhone?: string | null;

    @ApiPropertyOptional({
        description: 'Enlace a la página de Facebook',
        type: String,
        example: 'https://facebook.com/transporteandino',
    })
    @IsOptional()
    @IsUrl()
    facebookUrl?: string | null;

    @ApiPropertyOptional({
        description: 'Enlace a la cuenta de Instagram',
        type: String,
        example: 'https://instagram.com/transporteandino',
    })
    @IsOptional()
    @IsUrl()
    instagramUrl?: string | null;

    @ApiPropertyOptional({
        description: 'Enlace a la cuenta de Twitter (X)',
        type: String,
        example: 'https://twitter.com/transporteandino',
    })
    @IsOptional()
    @IsUrl()
    twitterUrl?: string | null;

    @ApiPropertyOptional({
        description: 'Enlace a la página de LinkedIn',
        type: String,
        example: 'https://linkedin.com/company/transporteandino',
    })
    @IsOptional()
    @IsUrl()
    linkedinUrl?: string | null;

    @ApiPropertyOptional({
        description: 'URL de la política de privacidad',
        type: String,
        example: 'https://www.transporteandino.com/privacy-policy',
    })
    @IsOptional()
    @IsUrl()
    privacyPolicyUrl?: string | null;

    @ApiPropertyOptional({
        description: 'URL de los términos y condiciones',
        type: String,
        example: 'https://www.transporteandino.com/terms',
    })
    @IsOptional()
    @IsUrl()
    termsUrl?: string | null;
}


export class LogoUpdate {
    @ApiProperty({
        description: 'url del avatar company ',
        type: String,
        example: 'url del avatar company',
    })
    @IsOptional()
    @IsString()
    logoUrl!: string;
}