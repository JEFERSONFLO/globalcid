import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class CreateAvailable {
  @ApiProperty({ example: 'b123-uuid', description: 'ID del bus asociado' })
  @IsString()
  busId!: string;

  @ApiProperty({ example: '2025-11-06T08:00:00.000', description: 'Fecha y hora de inicio' })
  @IsString()
  startDate!: string;

  @ApiProperty({ example: '2025-11-06T10:00:00.000', description: 'Fecha y hora de fin' })
  @IsString()
  endDate!: string;

  @ApiProperty({ example: '08:30', description: 'Hora de salida (HH:mm)' })
  @IsString()
  departureTime!: string;
   @ApiProperty({ example: 'b123-uuid', description: 'ID del bus asociado' })
  @IsString()
  routeId!: string
  @ApiProperty({ example: '120', description: 'Duración en minutos como string' })
  @IsString()
  durationMinutes!: string;

  @ApiProperty({ example: '10:30', description: 'Hora estimada de llegada (HH:mm)' })
  @IsString()
  arrivalTime!: string;

  @ApiProperty({ example: 45.50, description: 'Precio del boleto' })
  @IsNumber()
  price!: number;

  @ApiProperty({ example: 'term123', description: 'ID de la terminal de salida' })
  @IsString()
  departureTerminalId!: string;

  @ApiProperty({ example: 'term456', description: 'ID de la terminal de llegada' })
  @IsString()
  arrivalTerminalId!: string;
}
export class UpdateAvailable extends PartialType(CreateAvailable) { }