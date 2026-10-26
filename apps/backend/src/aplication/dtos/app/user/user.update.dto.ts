import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches } from 'class-validator';

export class UserUpdateDto {
  @ApiProperty({ example: '52357412' })
  @IsOptional()
  @Matches(/^\d{8}$/, {
    message: 'El DNI debe tener exactamente 8 dígitos numéricos',
  })
  dni?: string;

  @ApiProperty({ example: 'Juan' })
  @IsOptional()
  @IsString()
  first_name?: string;

  @ApiProperty({ example: 'Perez' })
  @IsOptional()
  @IsString()
  last_name?: string;
  @ApiProperty({
    example: 'filename.jpg',
    description: 'Nombre del archivo de avatar',
  })
  @IsOptional()
  @IsString()
  avatar?: string;
  @ApiProperty({ example: '987654321' })
  @IsOptional()
  @Matches(/^\d{9}$/, {
    message: 'El teléfono debe tener 9 dígitos',
  })
  phone?: string;

  @ApiProperty({ example: 'correo@example.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Correo electrónico no válido' })
  email?: string;
}
