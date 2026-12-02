import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class IndependentReservationDto {
  @ApiProperty({
    example: '51f3dde4-e68f-4037-82d5-dd4e4c398725',
    description: 'ID único del bus',
    format: 'uuid',
  })
  @IsString()
  busId!: string;

  @ApiProperty({
    example: '1',
    description: 'ID de la ruta',
  })
  @IsString()
  idRoute!: string;

  @ApiProperty({
    example:
      '60909437-cbdf-4a0a-bcac-1ae46a62b3fb,6cdaaaca-201c-48cd-adc8-33c650144b06,8079a1fc-e2b4-46e5-b48e-06cb996e8494,220eb7c6-cdbe-42ec-aec1-95263a8c47f8,ba31249e-f6d8-4c3c-8235-dd2b337807ba',
    description: 'Lista de IDs de asientos separados por comas',
  })
  @IsString()
  seatIds!: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ef',
    description: 'ID de disponibilidad del bus',
    format: 'uuid',
  })
  @IsUUID()
  busAvailabilityId!: string;
}

/**
 * Contrato nuevo: la preferencia se crea para una reserva ya existente.
 * Los campos antiguos se conservan temporalmente para aplicaciones instaladas
 * que todavía realizan ambos pasos con una sola llamada.
 */
export class CreateIndependentPreferenceDto {
  @ApiProperty({ required: false, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  reservationId?: string;

  @ApiProperty({ required: false, format: 'uuid' })
  @ValidateIf((value: CreateIndependentPreferenceDto) => !value.reservationId)
  @IsString()
  busId?: string;

  @ApiProperty({ required: false })
  @ValidateIf((value: CreateIndependentPreferenceDto) => !value.reservationId)
  @IsString()
  idRoute?: string;

  @ApiProperty({ required: false })
  @ValidateIf((value: CreateIndependentPreferenceDto) => !value.reservationId)
  @IsString()
  seatIds?: string;

  @ApiProperty({ required: false, format: 'uuid' })
  @ValidateIf((value: CreateIndependentPreferenceDto) => !value.reservationId)
  @IsUUID()
  busAvailabilityId?: string;
}
