import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { TyposNotificationCompanyTenant } from 'generated/prisma/client';

export class CreatePanelBusNotificationDto {
  @ApiProperty({
    example: '21bd4c47-ef93-4118-a6ca-46cbcfa7c035',
    description: 'ID de la empresa que recibira la notificacion',
  })
  @IsUUID('4', { message: 'companyTenantId debe ser un UUID valido' })
  companyTenantId!: string;

  @ApiProperty({
    example: 'Revision requerida',
    description: 'Titulo de la notificacion',
  })
  @IsString({ message: 'El titulo debe ser texto' })
  @IsNotEmpty({ message: 'El titulo es obligatorio' })
  @MaxLength(255, { message: 'El titulo no puede superar 255 caracteres' })
  title!: string;

  @ApiProperty({
    example: 'Necesitamos que revisen la documentacion del bus ABC-123.',
    description: 'Contenido de la notificacion',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'El contenido debe ser texto' })
  body?: string;

  @ApiProperty({
    enum: TyposNotificationCompanyTenant,
    example: TyposNotificationCompanyTenant.Alert,
    description: 'Tipo de notificacion para el panel bus',
    required: false,
  })
  @IsOptional()
  @IsEnum(TyposNotificationCompanyTenant, {
    message: 'type debe ser un tipo de notificacion valido',
  })
  type?: TyposNotificationCompanyTenant;
}
