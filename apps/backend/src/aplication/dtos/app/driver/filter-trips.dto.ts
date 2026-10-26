// src/aplication/dtos/driver/filter-trips.dto.ts
import { StatusTrip } from 'generated/prisma/client';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterTripsDto {
    @ApiPropertyOptional({
        description: 'Estado del viaje a filtrar (si no se pasa, traerá todos)',
        enum: StatusTrip,
        example: StatusTrip.Completed,
    })
    @IsOptional()
    @IsEnum(StatusTrip)
    status?: StatusTrip;

    @ApiPropertyOptional({
        description: 'Cantidad máxima de resultados a devolver',
        type: Number,
        example: 10,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number;

    @ApiPropertyOptional({
        description: 'Número de resultados a omitir (para paginación)',
        type: Number,
        example: 0,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    offset?: number;
}
