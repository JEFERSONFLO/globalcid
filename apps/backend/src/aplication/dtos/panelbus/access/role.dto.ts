import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class RoleDto {
    @ApiProperty({
        description: "Nombre del rol",
        example: "Administrador",
    })
    @IsString()
    name!: string;

    @ApiProperty({
        description: "Descripción del rol",
        example: "Rol con acceso completo al sistema",
    })
    @IsString()
    description!: string;
}