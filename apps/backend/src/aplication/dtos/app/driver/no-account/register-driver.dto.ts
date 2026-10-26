import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class RegisterDriverDto {
  @ApiProperty({
    description: 'Uuid del usuario',
    example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
  })
  @IsString()
  iduser!: string;
  @ApiProperty({
    description: 'URL pública de la foto a agregar',
    example: 'https://.../foto1.jpg',
  })
  @IsOptional()
  @IsUrl()
  avatar?: string;
  @ApiProperty({
    description: 'Alias con el que los pasajeros conocera al conductor',
    example: 'alias',
  })
  @IsString()
  alias!: string;
}

export class RegisterDriverDtoAccount {
  @ApiProperty({
    description: 'Uuid del usuario',
    example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
  })
  @IsString()
  @IsOptional()
  iduser?: string;
  @ApiProperty({
    description: 'URL pública de la foto a agregar',
    example: 'https://.../foto1.jpg',
  })
  @IsOptional()
  @IsUrl()
  avatar?: string;
  @ApiProperty({
    description: 'Alias con el que los pasajeros conocera al conductor',
    example: 'alias',
  })
  @IsString()
  @IsNotEmpty()
  alias!: string;
}
