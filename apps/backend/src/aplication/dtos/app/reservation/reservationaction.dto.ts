import { ApiProperty } from "@nestjs/swagger";
import { ReservationStatus }  from 'generated/prisma/client';
import { IsUUID, IsEnum } from "class-validator";

export class ReservationActionDto {
    @ApiProperty({
        example: 'c1665875-7625-468d-91ce-5b7160311c44',
        description: 'ID de la reserva a actuar',
    })
    @IsUUID('4', { message: 'El reservationId debe ser un UUID válido' })
    reservationId!: string;

    @ApiProperty({
        example: ReservationStatus.ACCEPTED,
        description: 'Acción a realizar sobre la reserva',
        enum: [ReservationStatus.ACCEPTED, ReservationStatus.REJECTED],
    })
    @IsEnum([ReservationStatus.ACCEPTED, ReservationStatus.REJECTED] as unknown as ReservationStatus[], {
        message: 'La acción debe ser ACCEPTED o REJECTED',
    })
    action!: ReservationStatus;
}
