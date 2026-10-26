import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class ReservationClientDto {
  @ApiProperty({
    example: 'a4b5c6d7-89ef-4a12-bcde-1234567890ab',
    description: 'ID del cliente que está realizando la reserva',
    required: true,
  })
  @IsOptional()
  @IsUUID()
  idClient!: string;
}
