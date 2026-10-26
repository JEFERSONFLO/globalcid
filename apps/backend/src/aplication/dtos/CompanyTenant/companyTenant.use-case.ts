import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Shipments } from '../panelbus/post/post.dto';
import { Type } from 'class-transformer';

export class ConfirmReservationDto {
    @ApiProperty({
        example: '51f3dde4-e68f-4037-82d5-dd4e4c398725',
        description: 'ID único del bus',
        format: 'uuid',
    })
    @IsString()
    busId!: string;

    @ApiProperty({
        example: '1',
        description: 'ID de la ruta',
    })
    @IsString()
    idRoute!: string;

    @ApiProperty({
        example:
            '60909437-cbdf-4a0a-bcac-1ae46a62b3fb,6cdaaaca-201c-48cd-adc8-33c650144b06,8079a1fc-e2b4-46e5-b48e-06cb996e8494,220eb7c6-cdbe-42ec-aec1-95263a8c47f8,ba31249e-f6d8-4c3c-8235-dd2b337807ba',
        description: 'Lista de IDs de asientos separados por comas',
    })
    @IsString()
    @IsOptional()
    seatIds?: string;

    @ApiProperty({
        example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ef',
        description: 'ID de disponibilidad del bus',
        format: 'uuid',
    })
    @IsUUID()
    busAvailabilityId!: string;


    @ApiProperty({
        example: '12345678',
        description: 'DNI del remitente o destinatario de la encomienda',
        required: false,
    })
    @IsString()
    @IsOptional()
    dni?: string;

    @ApiProperty({
        example: 'Paquete pequeño con documentos',
        description: 'Descripción corta de la encomienda',
        required: false,
    })
    @IsString()
    @IsOptional()
    descripcion?: string;

    @ApiProperty({
        example: 'https://miapp.com/uploads/foto_paquete.jpg',
        description: 'Foto del paquete o comprobante (URL o nombre de archivo)',
        required: false,
    })
    @IsString()
    @IsOptional()
    foto?: string;

    @ApiProperty({
        example: 'sol123',
        description: 'Palabra secreta para recoger la encomienda',
        required: false,
    })
    @IsString()
    @IsOptional()
    palabraSecreta?: string;
    @ApiProperty({
        type: () => Shipments,
        isArray: true,
        required: false,
        description: "List of shipments",
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => Shipments)
    encomiendas?: Shipments[];
}
