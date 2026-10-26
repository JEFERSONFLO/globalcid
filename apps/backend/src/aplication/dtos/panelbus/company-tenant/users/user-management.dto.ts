import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateUserBusDto {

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

    @ApiPropertyOptional({
        example: 'juan@email.com',
        description: 'Correo electrónico del usuario',
    })
    @IsEmail()
    @IsOptional()
    email?: string;
}