import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsInt,
  Min,
  IsOptional,
  ValidateNested,
  IsArray,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SeatDto {
  @ApiProperty({ description: 'Índice del asiento', example: 1 })
  @IsNumber()
  seatIndex!: number;

  @ApiProperty({
    description: 'Posición del asiento',
    example: 'Delantero izquierdo',
  })
  @IsString()
  position!: string;
}



export class SeatDtoReservation {
  @ApiProperty({
    example: 'e8a1f9dc-1234-4bc1-bc70-6ea2f1b76122',
    description: 'ID del conductor',
  })
  idSeat!: string;

  @ApiProperty({ description: 'Índice del asiento', example: 1 })
  @IsNumber()
  seatIndex?: number;

  @ApiProperty({
    description: 'Posición del asiento',
    example: 'Delantero izquierdo',
  })
  @IsString()
  position?: string;
}
export class CreateReservationDto {
  @ApiProperty({
    example: 'c1665875-7625-468d-91ce-5b7160311c44',
    description: 'ID del conductor',
  })
  @IsString()
  idDriver!: string;

  @ApiProperty({
    example: '1ef5de83-1e8b-43d9-8154-8c6fb7466af1',
    description: 'ID de la ruta',
  })
  @IsString()
  idRoute!: string;

  @ApiProperty({
    example: 'aae95c24-4e2f-4abc-95f9-fc19ff2c6ede',
    description: 'ID del vehículo',
  })
  @IsUUID()
  idVehicle!: string;

  @ApiProperty({
    description: 'Lista de IDs de los asientos seleccionados',
    example: [
      '2cc09929-5a23-4f78-b372-6c1dde2d9cb8',
      '3efe8204-ed66-4bce-8cda-33353bbbfd13',
    ],
  })
  @IsArray()
  seats!: SeatDtoReservation[];

  @ApiProperty({ description: 'Tarifa por asiento que vio el pasajero', example: 8.5 })
  @IsNumber()
  @Min(0.01)
  quotedFarePerSeat!: number;
}

export class SeatsId {
  idsSeat!: string[];
}