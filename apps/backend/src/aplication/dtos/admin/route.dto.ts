import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsNumber,
    IsOptional,
    IsString,
    IsNotEmpty,
    Min,
    ValidateNested,
    IsArray,
    IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TripMode } from 'generated/prisma/enums';

export class CreateRouteDto {
    @ApiProperty({
        description: 'Nombre de la ruta',
        example: 'Ruta Lima – Arequipa',
    })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiProperty({
        description: 'Ciudad o punto de origen',
        example: 'Lima',
    })
    @IsString()
    @IsNotEmpty()
    origin!: string;

    @ApiPropertyOptional({
        description: 'Latitud del origen',
        example: -12.0464,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    originLat?: number;

    @ApiPropertyOptional({
        description: 'Longitud del origen',
        example: -77.0428,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    originLng?: number;

    @ApiProperty({
        description: 'Ciudad o punto de destino',
        example: 'Arequipa',
    })
    @IsString()
    @IsNotEmpty()
    destination!: string;

    @ApiPropertyOptional({
        description: 'Latitud del destino',
        example: -16.409,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    destinationLat?: number;

    @ApiPropertyOptional({
        description: 'Longitud del destino',
        example: -71.5375,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    destinationLng?: number;

    @ApiPropertyOptional({
        description: 'Distancia total en kilómetros',
        example: 1000,
        minimum: 0,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    distanceKm?: number;

    @ApiPropertyOptional({
        description: 'Tiempo estimado en minutos',
        example: 720,
        minimum: 0,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    estimatedTime?: number;

    @ApiPropertyOptional({
        description: 'Costo por asiento',
        example: 25.5,
        minimum: 0,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    costPerSeat?: number;

    @ApiPropertyOptional({
        description: 'Indica si la ruta está activa',
        example: true,
        default: true,
    })
    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @ApiProperty({
        description: 'Modo del viaje',
        enum: TripMode,
        example: TripMode.QUICK,
    })
    @IsEnum(TripMode)
    tripMode!: TripMode;
}
export class CreateManyRouteDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateRouteDto)
    @ApiProperty({ type: [CreateRouteDto] })
    routes!: CreateRouteDto[];
}