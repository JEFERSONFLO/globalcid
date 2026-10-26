import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsArray,
    IsNotEmpty,
    IsString,
    ValidateNested,
} from 'class-validator';
import { CreateSvgFloorDto } from './layout.floor.dto';

export class CreateSvgLayoutDto {
    @ApiProperty({
        example: 'bus-42-asientos',
        description: 'Identificador único del layout en el sistema. Se utiliza como clave técnica para referenciar la configuración del vehículo.',
    })
    @IsString()
    @IsNotEmpty()
    key!: string;

    @ApiProperty({
        example: 'Bus 42 Asientos Estándar',
        description: 'Nombre descriptivo del layout que será visible para los usuarios en la interfaz.',
    })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiProperty({
        example: 'Configuración estándar para bus con 42 asientos',
        description: 'Descripción detallada del layout, indicando la distribución, características o propósito de la configuración.',
    })
    @IsString()
    @IsNotEmpty()
    description!: string;

    @ApiProperty({
        example: '42',
        description: 'Cantidad total de asientos disponibles en el layout del vehículo.',
    })
    @IsString()
    @IsNotEmpty()
    seats!: string;

    @ApiProperty({
        example: 'bus',
        description: 'Tipo de vehículo al que pertenece este layout (por ejemplo: bus, minibus, minivan, etc.).',
    })
    @IsString()
    @IsNotEmpty()
    vehicleTypes!: string;

    @ApiProperty({
        example: '1',
        description: 'Cantidad total de pisos que contiene el vehículo en esta configuración.',
    })
    @IsString()
    @IsNotEmpty()
    floor!: string;

    @ApiProperty({
        type: [CreateSvgFloorDto],
        description: 'Lista de pisos que componen el layout, incluyendo su configuración y distribución de asientos en cada uno.',
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateSvgFloorDto)
    floors!: CreateSvgFloorDto[];
}