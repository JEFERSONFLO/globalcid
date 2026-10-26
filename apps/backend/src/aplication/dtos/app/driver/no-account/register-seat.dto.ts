import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsArray,
    IsNumber,
    IsOptional,
    IsString,
    ValidateNested,
} from 'class-validator';

export class SeatDto {
    @ApiProperty({
        description: 'Nombre del asiento (AB-1 BC-1)',
        example: 'Delantero izquierdo',
    })
    @IsString()
    name!: string;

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

export class RegisterSeatsDto {
    @ApiProperty({
        description: '34f53bcd-c0ca-4d16-afbf-90e2de8e2d39',
        example: '34f53bcd-c0ca-4d16-afbf-90e2de8e2d39',
    })
    @IsString()
    @IsOptional()
    driverId?: string;

    @ApiProperty({
        description: 'c72a49ba-87f7-499c-b316-55af90ca5004',
        example: 'c72a49ba-87f7-499c-b316-55af90ca5004',
    })
    @IsString() @IsOptional()
    vehicleId?: string;

    @ApiProperty({
        description: 'Lista de asientos',
        type: [SeatDto],
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SeatDto)
    seats!: SeatDto[];
}
export class SeatsV2 {
    @ApiProperty({
        example: '34f53bcd-c0ca-4d16-afbf-90e2de8e2d39',
        description: 'ID del asiento en la base de datos (svgSeatId)'
    })
    @IsString()
    seatSvgId!: string;

    @ApiProperty({
        example: 'CONDUCTOR',
        description: 'Nombre asignado al asiento'
    })
    @IsString()
    name!: string;
    @ApiProperty({
        example: 'seat-32',
        description: 'key  del asiento en el svg'
    })
    @IsString()
    @IsOptional()
    key_svg?: string;
}
export class SeatLayoutDtoV2 {
    @ApiProperty({
        description: '34f53bcd-c0ca-4d16-afbf-90e2de8e2d39',
        example: '34f53bcd-c0ca-4d16-afbf-90e2de8e2d39',
    })
    @IsString()
    @IsOptional()
    driverId?: string;

    @ApiProperty({
        description: 'c72a49ba-87f7-499c-b316-55af90ca5004',
        example: 'c72a49ba-87f7-499c-b316-55af90ca5004',
    })
    @IsString() @IsOptional()
    vehicleId?: string;
    @ApiProperty({
        type: [SeatsV2],
        description: 'Array de asignaciones de asientos con sus nombres.',
        required: false

    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SeatsV2)
    @IsOptional()
    seatv2?: SeatsV2[]
}
