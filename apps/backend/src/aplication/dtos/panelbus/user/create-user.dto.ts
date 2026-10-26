import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class CreatePanelBusUserDto {
  @ApiProperty({
    example: '52357412',
    description: 'DNI del usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'El DNI es obligatorio' })
  @Matches(/^\d{8}$/, {
    message: 'El DNI debe tener exactamente 8 dígitos numéricos',
  })
  dni!: string;

  @ApiProperty({
    example: 'Juan',
    description: 'Nombres del usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  first_name!: string;

  @ApiProperty({
    example: 'Pérez',
    description: 'Apellidos del usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  last_name!: string;

  @ApiPropertyOptional({
    example: '987654321',
    description: 'Número de teléfono del usuario',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{9}$/, {
    message: 'El teléfono debe tener exactamente 9 dígitos',
  })
  phone?: string;

  @ApiProperty({
    example: 'usuario@empresa.com',
    description: 'Correo electrónico del usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  email!: string;

  @ApiPropertyOptional({
    example: 'Av. Los Libertadores 123',
    description: 'Dirección del usuario',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    example: 'cm8role123456789',
    description: 'ID del rol asignado al usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'El rol es obligatorio' })
  role!: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Contraseña del usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres',
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/, {
    message:
      'La contraseña debe contener una mayúscula, una minúscula, un número y un carácter especial',
  })
  password!: string;
}