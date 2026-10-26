import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsArray,
    IsInt,
    IsNotEmpty,
    IsString,
    ValidateNested,
} from 'class-validator';
import { CreateSvgSeatDto } from './layout.seat.dto';


export class CreateSvgFloorDto {
    @ApiProperty({
        example: 1,
        description: 'Número de piso',
    })
    @IsInt()
    floor!: number;

    @ApiProperty({
        example: 'bus-42-asientos-piso-1',
        description: 'Clave del SVG del piso',
    })
    @IsString()
    @IsNotEmpty()
    svgKey!: string;



    @ApiProperty({
        type: [CreateSvgSeatDto],
        description: 'Asientos del piso',
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateSvgSeatDto)
    seats!: CreateSvgSeatDto[];
}
