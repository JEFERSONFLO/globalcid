import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsOptional, IsString } from "class-validator"

import { ApiProperty } from '@nestjs/swagger';

export class Rol {
    name!: string
}
export class UserResponse {

    id!: string
    first_name!: string
    last_name!: string
    dni!: string
    address!: string
    email!: string
    phone!: string
    avatar!: string
    role!: Rol
}



export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'Juan', description: 'Nombre del usuario' })
    @IsString()
    @IsOptional()
    first_name?: string;

    @ApiPropertyOptional({
        example: 'Pérez',
        description: 'Apellido del usuario',
    })
    @IsString()
    @IsOptional()
    last_name?: string;

    @ApiPropertyOptional({ example: '12345678', description: 'DNI del usuario' })
    @IsString()
    @IsOptional()
    dni?: string;

    @ApiPropertyOptional({
        example: 'Av. Siempre Viva 123',
        description: 'Dirección del usuario',
    })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiPropertyOptional({
        example: '+51987654321',
        description: 'Teléfono del usuario',
    })
    @IsString()
    @IsOptional()
    phone?: string;
}


export class ChangePassword {
    @ApiProperty({
        description: 'Token enviado al correo para restablecer la contraseña',
        example: 'f1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0',
    })
    @IsString()
    token!: string;

    @ApiProperty({
        description: 'Nueva contraseña del usuario',
        example: 'NuevaContraseña123!',
    })
    @IsString()
    password!: string;
}
