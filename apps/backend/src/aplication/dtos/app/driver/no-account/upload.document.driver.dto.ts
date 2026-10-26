import { ApiProperty } from '@nestjs/swagger';
import { VehicleDocumentType } from 'generated/prisma/client';
import { IsEnum, IsOptional, IsString, IsUrl } from 'class-validator';

export class UploadDocumentDto {
  @ApiProperty({
    description: 'Uuid del usuario',
    example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
  })
  @IsString()
  @IsOptional()
  driverId?: string;
  @ApiProperty({
    description: 'Uuid del vehiculo',
    example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
  })
  @IsString()
  @IsOptional()
  vehicleId?: string;
  @ApiProperty({
    description: 'Tipo de documento del vehículo',
    enum: VehicleDocumentType,
    example: VehicleDocumentType.SOAT,
  })
  @IsEnum(VehicleDocumentType)
  type!: VehicleDocumentType;

  @ApiProperty({
    description: 'Número del documento a subir',
    example: '1452-ad41-5',
  })
  @IsString()
  number!: string;

  @ApiProperty({
    description: 'Fecha desde que el documento es válido (YYYY-MM-DD)',
    example: '2023-01-01',
  })
  @IsString()
  validFrom!: string;

  @ApiProperty({
    description: 'Fecha hasta que el documento es válido (YYYY-MM-DD)',
    example: '2024-01-01',
  })
  @IsString()
  validUntil!: string;

  @ApiProperty({
    description: 'URL del archivo subido',
    example: 'https://mi-servidor.com/uploads/documento.pdf',
  })
  @IsOptional()
  @IsUrl()
  fileUrl?: string;

}
