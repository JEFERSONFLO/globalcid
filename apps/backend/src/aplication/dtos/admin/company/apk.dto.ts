import { ApiProperty } from '@nestjs/swagger';
import { Platform }  from 'generated/prisma/client';
import {
    IsString,
    IsOptional,
    IsEnum,
    IsBoolean,
    IsInt,
    IsUrl,
} from 'class-validator';

export class CreateAppVersionDto {
    @ApiProperty({
        enum: Platform,
        description: 'Plataforma de la aplicación (ANDROID, IOS, WEB)',
        example: 'ANDROID',
    })
    @IsEnum(Platform)
    platform!: Platform;

    @ApiProperty({
        description: 'Versión de la aplicación',
        example: '1.0.3',
    })
    @IsString()
    version!: string;

    @ApiProperty({
        description: 'Número interno de build',
        example: 15,
        required: false,
    })
    @IsOptional()
    @IsInt()
    buildNumber?: number;

    @ApiProperty({
        description: 'Notas de cambios de esta versión',
        example: 'Se corrigieron errores y se mejoró el rendimiento.',
        required: false,
    })
    @IsOptional()
    @IsString()
    changelog?: string;

    @ApiProperty({
        description: 'URL de descarga del APK (solo Android)',
        example: 'https://miempresa.apk/downloads/app-1.0.3.apk',
        required: false,
    })
    @IsOptional()
    @IsUrl()
    apkUrl?: string;

    @ApiProperty({
        description: 'URL en App Store (solo iOS)',
        example: 'https://apps.apple.com/app/id123456789',
        required: false,
    })
    @IsOptional()
    @IsUrl()
    iosUrl?: string;

    @ApiProperty({
        description: 'URL de la versión web',
        example: 'https://app.miempresa.com',
        required: false,
    })
    @IsOptional()
    @IsUrl()
    webUrl?: string;

    @ApiProperty({
        description: 'Indica si la actualización es obligatoria',
        example: true,
        default: false,
    })
    @IsOptional()
    @IsBoolean()
    mandatory?: boolean;
    @ApiProperty({
        description: 'Nombre personalizado con el que se guardará el APK',
        example: 'mi-app-v1.0.3.apk',
        required: false,
    })
    @IsOptional()
    @IsString()
    apkFileName?: string;

}
