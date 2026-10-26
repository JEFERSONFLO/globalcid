import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class ValidCodeDto {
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
}
