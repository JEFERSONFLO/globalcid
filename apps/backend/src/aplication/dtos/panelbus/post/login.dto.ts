import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class LoginFactDto {
    @ApiProperty({ example: 'demo' })
    @IsString()
    @MinLength(3)
    usuario!: string;

    @ApiProperty({ example: 'demo' })
    @IsString()
    @MinLength(3)
    password!: string;
}