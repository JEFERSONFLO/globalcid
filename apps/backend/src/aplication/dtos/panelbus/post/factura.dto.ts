// ── dto/factura.dto.ts ────────────────────────────────────────────

import {
    IsString, IsNumber, IsOptional, IsArray, ValidateNested,
    IsPositive, Min, IsEmail, IsIn, ArrayMinSize
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ── Cliente ──────────────────────────────────────────────────────
export class ClienteFacturaPostDto {
    @ApiProperty({ example: '6', description: '1=DNI, 6=RUC, 4=CARNET EXT, 7=PASAPORTE' })
    @IsString()
    @IsIn(['1', '4', '6', '7'])
    tipoDoc!: string;

    @ApiProperty({ example: '20601284961', description: 'DNI (8 dígitos) o RUC (11 dígitos)' })
    @IsString()
    docIdentidad!: string;

    @ApiProperty({ example: 'EMPRESA SAC' })
    @IsString()
    razon_social!: string;

    @ApiPropertyOptional({ example: 'Av. Principal 123' })
    @IsString()
    @IsOptional()
    direccion?: string;

    @ApiPropertyOptional({ example: 'juan@example.com' })
    @IsEmail()
    @IsOptional()
    email?: string;

    @ApiPropertyOptional({ example: '987654321' })
    @IsString()
    @IsOptional()
    celular?: string;

    @ApiPropertyOptional({ example: '150101' })
    @IsString()
    @IsOptional()
    ubigeo?: string;
}

// ── Item ─────────────────────────────────────────────────────────
export class ItemFacturaPostDto {
    @ApiProperty({ example: "17", description: 'nombre descriptivo unico por sucursal' })
    @IsString()
    name_description!: string;

    @ApiProperty({ example: 2 })
    @IsNumber()
    @IsPositive()
    cantidad!: number;

    @ApiProperty({ example: 12.50, description: 'Precio unitario con IGV incluido' })
    @IsNumber()
    @IsPositive()
    precio_unitario!: number;

    @ApiPropertyOptional({ example: '10', description: '10=Gravado, 20=Exonerado, 30=Inafecto' })
    @IsString()
    @IsOptional()
    codigoafectacion?: string;

    @ApiPropertyOptional({ example: 0, description: 'Impuesto bolsas plásticas' })
    @IsNumber()
    @Min(0)
    @IsOptional()
    icbper?: number;
}

// ── Factura (body principal) ──────────────────────────────────────
export class CrearFacturaPostDto {
    @ApiProperty({ example: '03', description: '01=FACTURA, 02=NOTA DE VENTA, 03=BOLETA' })
    @IsString()
    @IsIn(['01', '02', '03'])
    tipo_comprobante!: string;

    @ApiPropertyOptional({ example: 'PEN', description: 'PEN o USD', default: 'PEN' })
    @IsString()
    @IsIn(['PEN', 'USD'])
    @IsOptional()
    moneda?: string;

    @ApiPropertyOptional({ example: "16", description: 'ID relacionado con la sucursal' })
    @IsString()
    @IsOptional()
    id_parent?: string;

    @ApiPropertyOptional({ example: '1', description: 'ID de serie del comprobante' })
    @IsString()
    @IsOptional()
    serie?: string;

    @ApiProperty({ type: ClienteFacturaPostDto })
    @ValidateNested()
    @Type(() => ClienteFacturaPostDto)
    cliente!: ClienteFacturaPostDto;

    @ApiProperty({ type: [ItemFacturaPostDto], minItems: 1 })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => ItemFacturaPostDto)
    items!: ItemFacturaPostDto[];

    @ApiPropertyOptional({ example: 0, description: 'Descuento global en soles' })
    @IsNumber()
    @Min(0)
    @IsOptional()
    descuento_global?: number;

    @ApiPropertyOptional({ example: '001', description: 'Código método de pago' })
    @IsString()
    @IsOptional()
    metodo_pago?: string;

    @ApiPropertyOptional({ example: 'Observaciones de la factura' })
    @IsString()
    @IsOptional()
    comentario?: string;

    @ApiPropertyOptional({ example: 'enviar', description: 'enviar o no_enviar' })
    @IsString()
    @IsIn(['enviar', 'no_enviar'])
    @IsOptional()
    envio_sunat?: string;
}