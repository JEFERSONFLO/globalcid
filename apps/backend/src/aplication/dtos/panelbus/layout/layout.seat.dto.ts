import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSvgSeatDto {
    @ApiProperty({
        example: 'seat-1',
        description: 'ID exacto del asiento dentro del SVG',
    })
    @IsString()
    @IsNotEmpty()
    svgSeatId!: string;
}
