// src/aplication/dtos/notification/send-notification.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class SendNotificationDto {
    @ApiProperty({ example: 'fcm_token_de_ejemplo', description: 'Token FCM del dispositivo' })
    @IsString()
    @IsNotEmpty()
    token!: string;

    @ApiProperty({ example: 'Hola', description: 'Título de la notificación' })
    @IsString()
    @IsNotEmpty()
    title!: string;

    @ApiProperty({ example: 'Este es un mensaje de prueba.', description: 'Cuerpo del mensaje' })
    @IsString()
    @IsNotEmpty()
    body!: string;

    @ApiPropertyOptional({
        example: 'https://mi-servidor.com/imagen.jpg',
        description: 'URL de imagen para mostrar en la notificación (solo Android)',
    })
    @IsString()
    @IsOptional()
    image?: string;

    @ApiPropertyOptional({ description: 'Datos adicionales personalizados (clave-valor)' })
    @IsObject()
    @IsOptional()
    data?: Record<string, string>;
}

