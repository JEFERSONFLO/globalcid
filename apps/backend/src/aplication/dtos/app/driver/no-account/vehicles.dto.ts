import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';

export class VehiclesDto {
    @ApiProperty({
        description: 'Uuid del usuario',
        example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
    })
    @IsString()
    @IsOptional()
    driverId?: string;

    @ApiProperty({
        description: 'Marca del vehículo',
        example: 'Toyota',
    })
    @IsString()
    brand!: string;

    @ApiProperty({
        description: 'Modelo del vehículo',
        example: 'Corolla',
    })
    @IsString()
    model!: string;

    @ApiProperty({
        description: 'Placa del vehículo',
        example: 'ABC-1234',
    })
    @IsString()
    plate!: string;

    @ApiProperty({
        description: 'Número de asientos',
        example: '5',
    })
    @IsNumber()
    seats!: number;

    @ApiProperty({
        description: 'Color del vehículo',
        example: 'Rojo',
    })
    @IsString()
    color!: string;

    @ApiProperty({
        description: 'Año de fabricación',
        example: 2021,
    })
    @IsNumber()
    year!: number;

    @ApiProperty({
        description: 'Número de pisos (para buses de dos pisos, etc.)',
        example: 1,
    })
    @IsNumber()
    floors!: number;
}
