import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RecoverPasswordDto {
  @ApiProperty({
    example: 'usuario@ejemplo.com',
    description:
      'Dirección de correo electrónico asociada a la cuenta cuya contraseña se desea recuperar',
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    example: '968521',
    description:
      'Código de validación que fue enviado al correo electrónico del usuario',
  })
  @IsNotEmpty()
  @IsString()
  @Length(6, 6, { message: 'El código debe tener exactamente 6 caracteres' })
  @Matches(/^[A-Za-z0-9]{6}$/, {
    message: 'El código solo puede contener letras y números',
  })
  code!: string;
  @ApiProperty({
    example: 'password5412',
    description: 'Ingresa la nueva contraseña',
  })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
    message:
      'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial',
  })
  password!: string;
}




export class ChangePasswordDto {
  @ApiProperty({ example: 'CurrentPassword123!' })
  @IsNotEmpty({ message: 'La contraseña actual es obligatoria' })
  @IsString()
  @MaxLength(128)
  currentPassword!: string;
}
