import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class CreateAdminDto {
  @ApiProperty({
    example: 'Juan',
    description: 'Nombres del administrador',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  firstName!: string;

  @ApiProperty({
    example: 'Pérez',
    description: 'Apellidos del administrador',
  })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  lastName!: string;

  @ApiPropertyOptional({
    example: '987654321',
    description: 'Número telefónico del administrador',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{9}$/, {
    message: 'El teléfono debe tener exactamente 9 dígitos',
  })
  phone?: string;

  @ApiProperty({
    example: 'correo@example.com',
    description: 'Correo electrónico del administrador',
  })
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  email!: string;

  @ApiProperty({
    example: 'cm5v8n3j10001abcd1234efgh',
    description: 'ID del rol que tendrá el administrador',
  })
  @IsString()
  @IsNotEmpty({ message: 'El rol es obligatorio' })
  staffRoleId!: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Contraseña del administrador',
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

  @ApiProperty({
    example: 'Password123!',
    description: 'Confirmación de la contraseña',
  })
  @IsString()
  @IsNotEmpty({ message: 'La confirmación de contraseña es obligatoria' })
  confirmPassword!: string;
}
export class UpdateUserDtoAdm extends OmitType(CreateAdminDto, ['password', 'confirmPassword', 'email'] as const) { }

export class CreateAdminWithRoleDto extends CreateAdminDto {
  @ApiProperty({
    example: '783cfa3a-de44-4985-906d-26ea458a826f',
    description: 'Rol del administrador dentro del sistema',
  })
  @IsNotEmpty({ message: 'El rol es obligatorio' })
  role!: string;
}


export class LogoUpdateUser {
  @ApiProperty({
    description: 'url del avatar company ',
    type: String,
    example: 'url del avatar company',
  })
  @IsOptional()
  @IsString()
  avatar!: string;
}