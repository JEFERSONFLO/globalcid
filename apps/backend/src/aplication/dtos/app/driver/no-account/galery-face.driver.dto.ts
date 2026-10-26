import { ApiProperty } from '@nestjs/swagger';
import { FaceType } from 'generated/prisma/client';
import { IsEnum, IsOptional, IsString, IsUrl } from 'class-validator';

export class FaceGalleryDto {
  @ApiProperty({
    description: 'Uuid del usuario',
    example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
  })
  @IsString()
  @IsOptional()
  driverId?: string;

  @ApiProperty({
    description: 'URL pública de la foto a agregar',
    example: 'https://.../foto1.jpg',
  })
  @IsOptional()
  @IsUrl()
  url?: string;

  @ApiProperty({
    description: 'Tipo de foto de la cara',
    enum: FaceType,
    example: FaceType.FRONTAL,
  })
  @IsEnum(FaceType)
  type!: FaceType;
}
