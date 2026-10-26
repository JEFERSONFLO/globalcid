import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";
import { Type } from "class-transformer";
import { IsArray, ValidateNested } from "class-validator";

export class PermissionCreateDto {
    @ApiProperty({
        description: "llave del permiso que se va a crear",
        example: " view_example"
    })
    @IsString()
    key!: string

}



export class PermissionCreateManyDto {
    @ApiProperty({ type: [PermissionCreateDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PermissionCreateDto)
    permissions!: PermissionCreateDto[];
}
