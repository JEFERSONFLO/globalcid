import { ApiProperty } from "@nestjs/swagger";
import { DriverStatus } from 'generated/prisma/client';
import { IsEnum, IsOptional, IsString } from "class-validator";

export class DriverValid {
    @ApiProperty({
        description: "Uuid del documento a validar",
        example: "d09854f0-ac1b-4b86-b611-d75aa1fa1a87",
    })
    @IsString()
    id!: string;

    @ApiProperty({
        description: "Razón de la validación o comentario opcional",
        example: "Documento vencido",
        required: false,
    })
    @IsOptional()
    @IsString()
    reason?: string;

    @ApiProperty({
        description: "Estado de la validación",
        enum: DriverStatus,
        example: DriverStatus.Approved,
    })
    @IsEnum(DriverStatus)
    status!: DriverStatus;
}



export class DriverValidGeneral {
    @ApiProperty({
        description: "Uuid del documento a validar",
        example: "d09854f0-ac1b-4b86-b611-d75aa1fa1a87",
    })
    @IsString()
    id!: string;
    @ApiProperty({
        description: "Estado de la validación",
        enum: DriverStatus,
        example: DriverStatus.Approved,
    })
    @IsEnum(DriverStatus)
    status!: DriverStatus;
}
