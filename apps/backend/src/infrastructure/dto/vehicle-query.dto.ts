// src/infrastructure/dto/vehicle-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';

export class VehicleQueryDto {
  @ApiPropertyOptional({
    description: 'Cantidad de elementos a retornar',
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Desde qué índice empezar (offset)',
    example: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;

  @ApiPropertyOptional({
    description: 'ID del router',
    example: 'a1234567-89ab-cdef-0123-456789abcdef',
  })
  @IsOptional()
  @IsString()
  routerId?: string;
}
