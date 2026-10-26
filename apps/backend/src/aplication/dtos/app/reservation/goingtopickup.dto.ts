import { ApiProperty } from '@nestjs/swagger';
import { RideStatus }  from 'generated/prisma/client';
import { IsEnum, IsUUID } from 'class-validator';

export class GoingtopickupDto {
    @ApiProperty({
        example: 'c1665875-7625-468d-91ce-5b7160311c44',
        description: 'ID de la reserva a actuar',
    })
    @IsUUID('4', { message: 'El reservationId debe ser un UUID válido' })
    reservationId!: string;

    @ApiProperty({
        example: RideStatus.ON_THE_WAY,
        description: 'Acción a realizar sobre la reserva',
        enum: [
            RideStatus.DROPPED_OFF,
            RideStatus.ON_THE_WAY,
            RideStatus.PICKED_UP,
            RideStatus.WAITING,
        ],
    })
    @IsEnum(
        [
            RideStatus.DROPPED_OFF,
            RideStatus.ON_THE_WAY,
            RideStatus.PICKED_UP,
            RideStatus.WAITING,
        ] as unknown as RideStatus[],
        {
            message: 'La acción debe ser ACCEPTED o REJECTED',
        },
    )
    goingto!: RideStatus;
}
