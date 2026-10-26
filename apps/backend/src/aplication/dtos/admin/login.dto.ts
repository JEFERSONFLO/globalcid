import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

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

  @ApiProperty({
    example: '123456',
    description: 'Código solicitado después de detectar fuerza bruta',
    required: false,
  })
  @IsOptional()
  @Matches(/^\d{6}$/, {
    message: 'verification_code debe tener exactamente 6 dígitos',
  })
  verification_code?: string;
}

export class GoogleLoginDto {
  @ApiProperty({
    example: 'token de la cuenta ',
    description: 'Token de la cuenta de gmail',
  })
  @IsString({ message: 'el token es obligatorio' })
  idToken!: string;
}
