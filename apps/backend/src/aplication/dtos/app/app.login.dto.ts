import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'juan.perez@example.com',
    description: 'Correo Electronico de la cuenta',
  })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  @IsEmail({}, { message: 'El correo debe ser válido' })
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    example: 'Password123!',
  })
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  @IsString()
  @MaxLength(128)
  password!: string;

/*   @ApiProperty({
    example: false,
    description: 'Indica si se debe mantener la sesión activa',
    required: false,
    default: false,
  })
  @IsBoolean({ message: 'remember_session debe ser un valor booleano' })
  remember_session!: boolean; */
}

export class GoogleLoginDto {
  @ApiProperty({
    example: 'token de la cuenta ',
    description: 'Token de la cuenta de gmail',
  })
  @IsString({ message: 'el token es obligatorio' })
  @IsNotEmpty({ message: 'el token es obligatorio' })
  @MaxLength(4096)
  idToken!: string;
}
