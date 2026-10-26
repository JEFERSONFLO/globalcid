import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsString, Min } from 'class-validator';

export class OfferDto {
  @ApiProperty({
    example: 'Promo 20% más créditos',
    description: 'Título de la promoción',
  })
  @IsString()
  title!: string;

  @ApiProperty({
    example: 'Aplica hasta fin de mes',

    description: 'Descripción opcional de la oferta',
  })
  @IsString()
  description?: string;

  @ApiProperty({
    example: 20,

    description: 'Cantidad de créditos adicionales otorgados',
  })
  @IsNumber()
  @Min(0)
  bonusCredits?: number;

  @ApiProperty({
    example: 10,

    description: 'Porcentaje de descuento aplicado',
  })
  @IsNumber()
  @Min(0)
  discountPct?: number;

  @ApiProperty({
    example: '2025-08-01T00:00:00Z',
    description: 'Fecha desde la cual la oferta es válida',
  })
  @IsDateString()
  validFrom!: Date;

  @ApiProperty({
    example: '2025-08-31T23:59:59Z',
    description: 'Fecha hasta la cual la oferta es válida',
  })
  @IsDateString()
  validTo!: Date;
  @ApiProperty({
    example: 'uuid-plan-v4',
    description: 'ID del plan de créditos al que pertenece la oferta',
  })
  @IsString()
  planId!: string;
}
