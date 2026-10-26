import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class LocationDto {
  @ApiProperty({
    description: 'Latitud de la ubicación',
    example: -13.7164309,
  })
  @IsNumber()
  latitude!: number;

  @ApiProperty({
    description: 'Longitud de la ubicación',
    example: -76.2219183,
  })
  @IsNumber()
  longitude!: number;
}


export class ValidationLocationDto {
  @ApiProperty({
    description: 'uuid del conductor',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  driverId!: string;
}