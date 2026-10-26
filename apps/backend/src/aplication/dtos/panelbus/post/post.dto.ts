import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsNotEmpty,
    IsBoolean,
    IsDefined,
    Equals,
    MaxLength,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Min,
    ValidateNested,
} from 'class-validator';
import { CrearFacturaPostDto } from './factura.dto';

export class ConfirmReservationPostDto {
    @ApiProperty({
        example: '51f3dde4-e68f-4037-82d5-dd4e4c398725',
        description: 'ID único del bus',
        format: 'uuid',
    })
    @IsString()
    busId!: string;
    @ApiProperty({
        example: '51f3dde4-e68f-4037-82d5-dd4e4c398725',
        description: 'ID unico del cliente registrado',
        format: 'uuid',
    })
    @IsString()
    id_client!: string;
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

    @ApiProperty({ description: 'Confirmación explícita de cobro por el cajero', example: true })
    @IsBoolean()
    @Equals(true, { message: 'Debes confirmar que el pago fue recibido antes de finalizar la venta.' })
    paymentReceived!: boolean;

    @ApiProperty({ description: 'Código del medio de pago verificado en caja', example: '001' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    paymentMethodCode!: string;

    @ApiProperty({
        type: () => CrearFacturaPostDto,
        required: true,
    })
    @IsDefined()
    @ValidateNested()
    @Type(() => CrearFacturaPostDto)
    datafactura!: CrearFacturaPostDto;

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

export class Recipient {
    @ApiProperty({ example: 'John Doe' })
    @IsString()
    @IsNotEmpty()
    fullName!: string;

    @ApiProperty({ example: '+51 987654321' })
    @IsString()
    @IsNotEmpty()
    phoneNumber!: string;

    @ApiProperty({ example: '123 Main Street' })
    @IsString()
    @IsNotEmpty()
    address!: string;

    @ApiProperty({ example: 'documento de identida' })
    @IsString()
    @IsNotEmpty()
    identificationDocument!: string;

    @ApiProperty({
        example: 'sol123',
        description: 'Palabra secreta para recoger la encomienda',
        required: false,
    })
    @IsString()
    @IsOptional()
    secretWord?: string;
}

export class Shipments {
    @ApiProperty({ type: Recipient })
    @ValidateNested()
    @Type(() => Recipient)
    recipient!: Recipient;

    @ApiProperty({ example: 'Electronics package' })
    @IsString()
    @IsNotEmpty()
    description!: string;

    @ApiProperty({
        example: 'https://miapp.com/uploads/foto_paquete.jpg',
        description: 'Foto del paquete o comprobante (URL o nombre de archivo)',
        required: false,
    })
    @IsString()
    @IsOptional()
    photoUrl?: string;

    @ApiProperty({ example: 2.5, minimum: 0.01 })
    @IsNumber()
    @Min(0.01)
    weight!: number;

    @ApiProperty({ example: 30, minimum: 0.1 })
    @IsNumber()
    @Min(0.1)
    length!: number;

    @ApiProperty({ example: 20, minimum: 0.1 })
    @IsNumber()
    @Min(0.1)
    width!: number;

    @ApiProperty({ example: 15, minimum: 0.1 })
    @IsNumber()
    @Min(0.1)
    height!: number;

    @ApiProperty({ example: 120.5, minimum: 0 })
    @IsNumber()
    @Min(0)
    totalPrice!: number;
}

export class UrlA4Data {
    @ApiProperty({
        example: 'https://fat.test/vistas/print/printer/?idCo=76&a4=A4',
        description: 'ID único del bus',
    })
    @IsString()
    url!: string;
}
export class UrltkData {
    @ApiProperty({
        example: 'https://fat.test/vistas/print/printer/?idCo=76&tk=TK',
        description: 'ID único del bus',
    })
    @IsString()
    url!: string;
} /*  "a4": "https://fat.test/vistas/print/printer/?idCo=76&a4=A4",
      "ticket": "https://fat.test/vistas/print/printer/?idCo=76&tk=TK" */
