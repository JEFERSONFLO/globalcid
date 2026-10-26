import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Matches, MinLength, Validate } from 'class-validator';
import { PasswordsMatchConstraint } from './passwords-match.validator';

export class RegisterDto {
  @ApiProperty({ example: 'Juan', description: 'Nombre del usuario' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  first_name!: string;

  @ApiProperty({ example: 'Pérez', description: 'Apellido del usuario' })
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  last_name!: string;

  @ApiProperty({
    example: 'juan.perez@example.com',
    description: 'Email válido',
  })
  @IsEmail({}, { message: 'El email debe ser válido' })
  email!: string;

  @ApiProperty({ example: 'Password123!' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
    message:
      'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial',
  })
  password!: string;

  @ApiProperty({
    example: 'password123',
    description: 'Confirmación de la contraseña',
  })
  @IsNotEmpty()
  @Validate(PasswordsMatchConstraint)
  confirmPassword!: string;

  @ApiProperty({ example: '+56912345678', description: 'Número telefónico' })
  @IsNotEmpty({ message: 'El teléfono es obligatorio' })
  phone!: string;
}
