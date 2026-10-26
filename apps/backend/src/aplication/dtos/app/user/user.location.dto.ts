import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class UserLocationDto {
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
