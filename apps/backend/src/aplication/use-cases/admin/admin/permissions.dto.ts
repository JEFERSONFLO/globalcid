import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsArray, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class PermissionIdsDto {
    @ApiProperty({
        description: 'ID de la cuenta a la que se asignarán los permisos',
        example: 'c1b8f6ce-6b29-4f39-bb6e-77b5d6e923e2',
    })
    @IsUUID('4')
    @IsNotEmpty()
    @Type(() => String)
    accountId!: string;

    @ApiProperty({
        description: 'Lista de UUIDs de permisos',
        example: [
            '2bd18e51-cd64-4472-ac4c-565c7289aac5',
            '11534995-aa8f-49d3-8c4a-d74258aa8874',
        ],
        isArray: true,
    })
    @IsArray()
    @IsUUID('4', { each: true })
    @Type(() => String)
    permissionIds!: string[];
}


export class ViewPermissions {
    @ApiProperty({
        description: 'ID de la cuenta a la que se asignarán los permisos',
        example: 'c1b8f6ce-6b29-4f39-bb6e-77b5d6e923e2',
    })
    @IsUUID('4')
    @IsNotEmpty()
    @Type(() => String)
    accountId!: string;
}