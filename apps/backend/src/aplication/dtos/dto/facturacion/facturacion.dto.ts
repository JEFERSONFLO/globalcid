import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class ItemFacturaDto {
    @ApiProperty({ example: 'NIU' })
    @IsString()
    unidad_de_medida!: string;

    @ApiProperty({ example: 'Producto de prueba' })
    @IsString()
    descripcion!: string;

    @ApiProperty({ example: 1 })
    @IsNumber()
    cantidad!: number;

    @ApiProperty({ example: 100 })
    @IsNumber()
    valor_unitario!: number;

    @ApiProperty({ example: 118 })
    @IsNumber()
    precio_unitario!: number;

    @ApiProperty({ example: 100 })
    @IsNumber()
    subtotal!: number;

    @ApiProperty({ example: 1 })
    @IsNumber()
    tipo_de_igv!: number;

    @ApiProperty({ example: 18 })
    @IsNumber()
    igv!: number;

    @ApiProperty({ example: 118 })
    @IsNumber()
    total!: number;
}

export class EnviarFacturaDto {
    @ApiProperty({ example: 'generar_comprobante' })
    @IsString()
    operacion!: string;

    @ApiProperty({ example: 1, description: '1 = Factura, 2 = Boleta' })
    @IsNumber()
    tipo_de_comprobante!: number;

    @ApiProperty({ example: 'F001' })
    @IsString()
    serie!: string;

    @ApiProperty({ example: 1 })
    @IsNumber()
    numero!: number;

    @ApiProperty({ example: 1 })
    @IsNumber()
    cliente_tipo_de_documento!: number;

    @ApiProperty({ example: '12345678' })
    @IsString()
    cliente_numero_de_documento!: string;

    @ApiProperty({ example: 'CLIENTE DEMO' })
    @IsString()
    cliente_denominacion!: string;

    @ApiProperty({ example: 'cliente@correo.com', required: false })
    @IsOptional()
    @IsString()
    cliente_email?: string;

    @ApiProperty({ example: '2025-11-13' })
    @IsString()
    fecha_de_emision!: string;

    @ApiProperty({ example: 1, description: '1 = Soles' })
    @IsNumber()
    moneda!: number;

    @ApiProperty({ example: 118 })
    @IsNumber()
    total!: number;

    @ApiProperty({ type: [ItemFacturaDto] })
    @IsArray()
    items!: ItemFacturaDto[];
}
