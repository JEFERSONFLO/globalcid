import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TripDetailsDto {
  @ApiProperty({
    example: 'aa875c24-9ff5-45a5-926c-3ea8f3b84f68',
    description: 'Id del Trip',
  })
  @IsString()
  TripId!: string;
}


export class VehiclePhotosDto {
  @ApiProperty({
    example: 'aa875c24-9ff5-45a5-926c-3ea8f3b84f68',
    description: 'Id del Vehicle',
  })
  @IsString()
  VehicleId!: string;
}
