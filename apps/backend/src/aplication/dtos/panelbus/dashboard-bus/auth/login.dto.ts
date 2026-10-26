import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';

export class LoginDto {
    @ApiProperty({
        example: 'juan.perez@example.com',
        description: 'Correo Electronico de la cuenta',
    })
    @IsNotEmpty({ message: 'El correo es obligatorio' })
    email!: string;

    @ApiProperty({
        example: 'Password123!',
    })
    @IsNotEmpty({ message: 'La contraseña es requerida' })
    password!: string;

    @ApiProperty({
        example: false,
        description: 'Indica si se debe mantener la sesión activa',
        required: false,
        default: false,
    })
    @IsBoolean({ message: 'remember_session debe ser un valor booleano' })
    remember_session!: boolean;
}