import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsUUID } from "class-validator"

export class CashDTO {
    @ApiProperty({
        description: "Código identificador de la caja",
        example: "CAJA-001",
    })
    @IsString()
    code!: string

    @ApiProperty({
        description: "Nombre de la caja",
        example: "Caja Principal",
    })
    @IsString()
    name!: string

    @ApiProperty({
        description: "ID del terminal al que pertenece la caja",
        example: "550e8400-e29b-41d4-a716-446655440000",
        format: "uuid",
    })
    @IsUUID()
    terminalId!: string
}
