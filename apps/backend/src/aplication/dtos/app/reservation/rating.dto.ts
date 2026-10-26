import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsUUID, Min, Max } from 'class-validator';

export class RatingDto {
  @ApiProperty({
    example: 'b3d3fbb5-61f1-4a2c-9f47-1c2b6b7b1f23',
    description: 'ID de la reserva a calificar',
  })
  @IsNotEmpty()
  @IsUUID()
  reservationId!: string;

  @ApiProperty({
    example: 85,
    description: 'Calificación del viaje (valor entre 1 y 100)',
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(100)
  rating!: number;
}
