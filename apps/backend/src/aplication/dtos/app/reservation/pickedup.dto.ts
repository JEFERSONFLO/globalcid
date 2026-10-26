import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class PickedUpDto {
    @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID de la reserva' })
    @IsNotEmpty()
    @IsString()
    reservationId!: string;
}
