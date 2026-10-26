import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    Matches
} from 'class-validator';

export class CreateChoferDto {
    @ApiProperty({
        description: 'Nombre completo del chofer',
        example: 'Juan Pérez',
    })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiProperty({
        description: 'Número de licencia del chofer',
        example: 'B12345678',
    })
    @IsString()
    @IsNotEmpty()
    licencia!: string;

    @ApiProperty({
        description: 'Número de teléfono del chofer',
        example: '+51987654321',
    })
    @IsString()
    @IsNotEmpty()
    @Matches(/^[0-9+]{6,15}$/, {
        message: 'telefono debe ser un número válido',
    })
    telefono!: string;

    @ApiProperty({
        description: 'ID del bus asignado al chofer',
        example: '8b29cd49-2c47-4fb6-9bed-3d8f33988ea1',
    })
    @IsUUID()
    @IsNotEmpty()
    busId!: string;
}

export class UpdateChoferDto {

    @ApiPropertyOptional({
        description: 'Nombre completo del chofer',
        example: 'Juan Pérez',
    })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional({
        description: 'Número de licencia del chofer',
        example: 'B12345678',
    })
    @IsOptional()
    @IsString()
    licencia?: string;

    @ApiPropertyOptional({
        description: 'Número de teléfono del chofer',
        example: '+51987654321',
    })
    @IsOptional()
    @IsString()
    @Matches(/^[0-9+]{6,15}$/, {
        message: 'telefono debe ser un número válido',
    })
    telefono?: string;
}
