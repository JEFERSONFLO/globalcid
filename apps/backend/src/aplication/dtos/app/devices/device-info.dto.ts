import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class DeviceInfoDto {
    @ApiProperty({
        description: 'Marca del dispositivo',
        example: 'Samsung',
        required: false,
    })
    @IsString()
    deviceBrand?: string;

    @ApiProperty({
        description: 'Modelo del dispositivo',
        example: 'Galaxy S23',
        required: false,
    })
    @IsString()
    deviceModel?: string;

    @ApiProperty({
        description: 'Sistema operativo del dispositivo',
        example: 'Android 14',
        required: false,
    })
    @IsString()
    deviceOs?: string;

    @ApiProperty({
        description: 'Nombre del navegador utilizado',
        example: 'Chrome',
        required: false,
    })
    @IsString()
    browserName?: string;

    @ApiProperty({
        description: 'Versión del navegador utilizado',
        example: '119.0.6045.123',
        required: false,
    })
    @IsString()
    browserVersion?: string;
}
