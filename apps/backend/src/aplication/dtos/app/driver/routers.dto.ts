import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class RoutesPreferred {
    @ApiProperty({
        description: "Uuid del documento a validar",
        example: "d09854f0-ac1b-4b86-b611-d75aa1fa1a87",
    })
    @IsString()
    id!: string;
}