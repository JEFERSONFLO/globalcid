import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpdateRadiusDto {
    @ApiProperty({
        description: 'Nuevo valor del radio permitido en metros',
        example: 1500,
        type: Number,
    })
    @IsInt()
    @Min(1)
    RADIUS_METERS!: number;
}


export class GetRadiusResponseDto {
    @ApiProperty({
        description: 'Valor actual del radio permitido en metros',
        example: 1500,
        type: Number,
    })
    RADIUS_METERS!: number;
}