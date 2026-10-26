import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";


export class RunTripDto {
    @ApiProperty({
        example: 'c1665875-7625-468d-91ce-5b7160311c44',
        description: 'ID del Trip a actuar',
    })
    @IsUUID('4', { message: 'El TripId debe ser un UUID válido' })
    TripId!: string
}