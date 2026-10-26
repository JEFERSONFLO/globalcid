import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsUUID, ArrayNotEmpty } from "class-validator";

export class AssignPermissionsToRoleDto {
    @ApiProperty({
        description: "ID del rol",
        example: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    })
    @IsUUID("4")
    roleId!: string;

    @ApiProperty({
        description: "IDs de permisos",
        example: [
            "c9bf9e57-1685-4c89-bafb-ff5af830be8a",
            "e1f1a5f2-2c0e-4b88-a8bb-91e8d5c55f33",
        ],
    })
    @IsArray()
    @ArrayNotEmpty()
    @IsUUID("4", { each: true })
    permissionIds!: string[];
}
