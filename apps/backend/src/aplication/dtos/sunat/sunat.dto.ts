import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsString, Length } from "class-validator";

export class SunatSearchClientDto {

    @ApiProperty({
        example: "20100070970",
        description: "Número de RUC/DNI del cliente a buscar",
    })
    @IsString()
    @IsNotEmpty()
    @Length(8, 11)
    docIdentidad!: string;

    @ApiProperty({
        example: "6",
        description: "Tipo de documento: 6 = RUC, 1 = DNI",
        enum: ["6", "1"],
        default: "6",
    })
    @IsString()
    @IsIn(["6", "1"])
    tipoDoc: "6" | "1" = "6";
}