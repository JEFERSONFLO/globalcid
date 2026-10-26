import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsNumber, IsArray, ValidateNested, IsOptional, IsBoolean } from 'class-validator';

class ItemDto {
    @ApiProperty({
        example: ['NIU', 'NIU'],
        description: 'Unidad de medida (Factura / Boleta)'
    })
    @IsString()
    unidad_de_medida!: string;

    @ApiProperty({
        example: ['ITEM001', 'ITEMBOLETA01'],
        description: 'Código del item (Factura / Boleta)'
    })
    @IsString()
    codigo!: string;

    @ApiProperty({
        example: ['10000000', '10000000'],
        description: 'Código SUNAT del producto (Factura / Boleta)'
    })
    @IsString()
    codigo_producto_sunat!: string;

    @ApiProperty({
        example: ['VENTA DE PRODUCTO X', 'RESERVA DE ASIENTO'],
        description: 'Descripción del item (Factura / Boleta)'
    })
    @IsString()
    descripcion!: string;

    @ApiProperty({
        example: [2, 1],
        description: 'Cantidad (Factura / Boleta)'
    })
    @IsNumber()
    cantidad!: number;

    @ApiProperty({
        example: [500, 500],
        description: 'Valor unitario sin IGV (Factura / Boleta)'
    })
    @IsNumber()
    valor_unitario!: number;

    @ApiProperty({
        example: [590, 590],
        description: 'Precio unitario con IGV (Factura / Boleta)'
    })
    @IsNumber()
    precio_unitario!: number;

    @ApiProperty({
        example: [1000, 500],
        description: 'Subtotal (Factura / Boleta)'
    })
    @IsNumber()
    subtotal!: number;

    @ApiProperty({
        example: [1, 1],
        description: 'Tipo de IGV (Factura / Boleta)'
    })
    @IsNumber()
    tipo_de_igv!: number;

    @ApiProperty({
        example: [180, 90],
        description: 'IGV aplicado (Factura / Boleta)'
    })
    @IsNumber()
    igv!: number;

    @ApiProperty({
        example: [1180, 590],
        description: 'Total por item (Factura / Boleta)'
    })
    @IsNumber()
    total!: number;
}

class GuiaDto {
    @ApiProperty({
        example: [1, 1],
        description: 'Tipo de guía (Factura / Boleta)'
    })
    @IsNumber()
    guia_tipo!: number;

    @ApiProperty({
        example: ['T001-123', 'T002-55'],
        description: 'Serie y número de guía (Factura / Boleta)'
    })
    @IsString()
    guia_serie_numero!: string;
}

class VentaAlCreditoDto {
    @ApiProperty({
        example: [1, 1],
        description: 'Número de cuota (Factura / Boleta)'
    })
    @IsNumber()
    cuota!: number;

    @ApiProperty({
        example: ['2025-12-01', '2025-12-10'],
        description: 'Fecha de pago (Factura / Boleta)'
    })
    @IsString()
    fecha_de_pago!: string;

    @ApiProperty({
        example: [600, 350],
        description: 'Importe de cuota (Factura / Boleta)'
    })
    @IsNumber()
    importe!: number;
}

export class GenerarComprobanteReservaDto {
    @ApiProperty({
        example: ['generar_comprobante', 'generar_comprobante'],
        description: 'Operación (Factura / Boleta)'
    })
    @IsString()
    operacion!: string;

    @ApiProperty({
        example: ['1', '2'],
        description: 'Tipo comprobante: 1=Factura, 2=Boleta'
    })
    @IsString()
    tipo_de_comprobante!: string;

    @ApiProperty({
        example: ['FFF1', 'BBB1'],
        description: 'Serie (Factura / Boleta)'
    })
    @IsString()
    serie!: string;

    @ApiProperty({
        example: [150, 10],
        description: 'Número correlativo (Factura / Boleta)'
    })
    @IsNumber()
    numero!: number;

    @ApiProperty({
        example: [1, 1],
        description: 'Transacción SUNAT (Factura / Boleta)'
    })
    @IsNumber()
    sunat_transaction!: number;

    @ApiProperty({
        example: ['6', '1'],
        description: 'Tipo doc cliente: 6=RUC (Factura) / 1=DNI (Boleta)'
    })
    @IsString()
    cliente_tipo_de_documento!: string;

    @ApiProperty({
        example: ['20600695771', '44444444'],
        description: 'Número documento (Factura / Boleta)'
    })
    @IsString()
    cliente_numero_de_documento!: string;

    @ApiProperty({
        example: ['EMPRESA S.A.', 'CLIENTE PÉREZ'],
        description: 'Nombre cliente (Factura / Boleta)'
    })
    @IsString()
    cliente_denominacion!: string;

    @ApiProperty({
        example: ['AV LIMA 123', 'LIMA'],
        description: 'Dirección cliente (Factura / Boleta)'
    })
    @IsString()
    cliente_direccion!: string;

    @ApiProperty({
        example: ['empresa@correo.com', 'cliente@correo.com'],
        required: false
    })
    @IsOptional()
    @IsString()
    cliente_email?: string;

    @ApiProperty({
        example: ['2025-11-17', '2025-11-17'],
        description: 'Fecha emisión (Factura / Boleta)'
    })
    @IsString()
    fecha_de_emision!: string;

    @ApiProperty({
        example: [null, null],
        required: false
    })
    @IsOptional()
    @IsString()
    fecha_de_vencimiento?: string;

    @ApiProperty({
        example: ['1', '1'],
        description: 'Moneda (Factura / Boleta)'
    })
    @IsString()
    moneda!: string;

    @ApiProperty({
        example: [null, null],
        required: false
    })
    @IsOptional()
    @IsString()
    tipo_de_cambio?: string;

    @ApiProperty({
        example: [18, 18],
        description: 'IGV % (Factura / Boleta)'
    })
    @IsNumber()
    porcentaje_de_igv!: number;

    @ApiProperty({
        example: [1000, 600],
        description: 'Total gravada (Factura / Boleta)'
    })
    @IsNumber()
    total_gravada!: number;

    @ApiProperty({
        example: [180, 108],
        description: 'Total IGV (Factura / Boleta)'
    })
    @IsNumber()
    total_igv!: number;

    @ApiProperty({
        example: [1180, 708],
        description: 'Total general (Factura / Boleta)'
    })
    @IsNumber()
    total!: number;

    @ApiProperty({ example: [true, true] })
    @IsBoolean()
    enviar_automaticamente_a_la_sunat!: boolean;

    @ApiProperty({ example: [false, false] })
    @IsBoolean()
    enviar_automaticamente_al_cliente!: boolean;

    @ApiProperty({
        type: [ItemDto],
        description: 'Items (Factura / Boleta)'
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItemDto)
    items!: ItemDto[];

    @ApiProperty({
        type: [GuiaDto],
        required: false
    })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => GuiaDto)
    guias?: GuiaDto[];

    @ApiProperty({
        type: [VentaAlCreditoDto],
        required: false
    })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => VentaAlCreditoDto)
    venta_al_credito?: VentaAlCreditoDto[];
}
