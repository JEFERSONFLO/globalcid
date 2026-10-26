import { Type } from "class-transformer"
import {
    IsNumber,
    IsString,
    Min,
    IsPositive,
    IsOptional,
    IsArray,
    ValidateNested,
    IsIn,
    IsEmail,
    IsObject
} from "class-validator"
import { ApiProperty } from "@nestjs/swagger"

// DTO para el cliente
export class ClienteDto {
    @ApiProperty({
        example: "6",
        description: "Tipo de documento: 1=DNI, 6=RUC"
    })
    @IsString()
    tipoDoc!: string

    @ApiProperty({
        example: "20600000001",
        description: "Número de documento (DNI o RUC)"
    })
    @IsString()
    docIdentidad!: string

    @ApiProperty({
        example: "EMPRESA DE PRUEBA SAC",
        description: "Razón social o nombre del cliente",
        required: false
    })
    @IsOptional()
    @IsString()
    razon_social?: string

    @ApiProperty({
        example: "AV. PRUEBA 123",
        description: "Dirección del cliente",
        required: false
    })
    @IsOptional()
    @IsString()
    direccion?: string

    @ApiProperty({
        example: "cliente@example.com",
        description: "Email del cliente",
        required: false
    })
    @IsOptional()
    @IsEmail()
    email?: string

    @ApiProperty({
        example: "987654321",
        description: "Número de celular",
        required: false
    })
    @IsOptional()
    @IsString()
    celular?: string

    @ApiProperty({
        example: "150101",
        description: "Código de ubigeo",
        required: false
    })
    @IsOptional()
    @IsString()
    ubigeo?: string

    @ApiProperty({
        example: "1",
        description: "ID del cliente existente (opcional)",
        required: false
    })
    @IsOptional()
    @IsString()
    idCliente?: string
}

// DTO para cada item del comprobante
export class ItemComprobanteDto {
    @ApiProperty({
        example: 1,
        description: "ID del producto"
    })
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    idProducto!: number

    @ApiProperty({
        example: 2,
        description: "Cantidad del producto"
    })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    cantidad!: number

    @ApiProperty({
        example: 100.00,
        description: "Precio unitario con IGV"
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    precio_unitario!: number

    @ApiProperty({
        example: 84.75,
        description: "Valor unitario sin IGV"
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    valor_unitario!: number

    @ApiProperty({
        example: "10",
        description: "Código de tipo de afectación de IGV (10=Gravado, 20=Exonerado, etc.)"
    })
    @IsString()
    tipoigvLineaPos!: string

    @ApiProperty({
        example: 0,
        description: "Descuento aplicado a la línea"
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    descuento_item!: number

    @ApiProperty({
        example: 15.25,
        description: "IGV calculado por línea"
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    igv!: number

    @ApiProperty({
        example: 0,
        description: "ICBPER aplicado por línea"
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    icbper!: number
}

// DTO para detracción (opcional)
export class DetraccionDto {
    @ApiProperty({
        example: "01",
        description: "Código del tipo de detracción",
        required: false
    })
    @IsOptional()
    @IsString()
    tipodetraccion?: string

    @ApiProperty({
        example: 10,
        description: "Porcentaje de detracción",
        required: false
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    pordetraccion?: number

    @ApiProperty({
        example: 25.50,
        description: "Monto total de la detracción",
        required: false
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    totaldetraccion?: number

    @ApiProperty({
        example: "1",
        description: "ID de la cuenta bancaria para detracción",
        required: false
    })
    @IsOptional()
    @IsString()
    cuentadetraccion?: string

    @ApiProperty({
        example: "001",
        description: "Código del medio de pago para detracción",
        required: false
    })
    @IsOptional()
    @IsString()
    tipo_pago_detraccion?: string
}

// DTO principal del comprobante
export class VoucherDto {

    @ApiProperty({
        example: "01",
        description: "Tipo de comprobante: 01=Factura, 03=Boleta, 02=Nota de Venta"
    })
    @IsString()
    @IsIn(["01", "02", "03"])
    tipo_comprobante!: string

    @ApiProperty({
        example: "PEN",
        description: "Moneda del comprobante: PEN o USD"
    })
    @IsString()
    @IsIn(["PEN", "USD"])
    monedaPos!: string

    @ApiProperty({
        example: "1",
        description: "ID de la serie del comprobante"
    })
    @IsString()
    serie!: string

    @ApiProperty({
        example: 1,
        description: "ID de la sucursal"
    })
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    idSucursal!: number

    @ApiProperty({
        example: "25/05/2026",
        description: "Fecha del documento (formato dd/mm/YYYY)",
        required: false
    })
    @IsOptional()
    @IsString()
    fechaDoc?: string

    @ApiProperty({
        example: "25/06/2026",
        description: "Fecha de vencimiento (formato dd/mm/YYYY)",
        required: false
    })
    @IsOptional()
    @IsString()
    fechaVence?: string

    @ApiProperty({
        example: "001",
        description: "Código del método de pago",
        required: false
    })
    @IsOptional()
    @IsString()
    metodopago?: string

    @ApiProperty({
        example: "Venta de productos varios",
        description: "Observaciones o comentario",
        required: false
    })
    @IsOptional()
    @IsString()
    comentario?: string

    @ApiProperty({
        example: "enviar",
        description: "Envío a SUNAT: enviar, firmar",
        required: false
    })
    @IsOptional()
    @IsString()
    @IsIn(["enviar", "firmar"])
    envioSunat?: string

    @ApiProperty({
        example: "n",
        description: "Enviar email: s=Si, n=No",
        required: false
    })
    @IsOptional()
    @IsString()
    modoemail?: string

    @ApiProperty({
        example: "si",
        description: "Enviar por WhatsApp: si, no",
        required: false
    })
    @IsOptional()
    @IsString()
    enviawsc?: string

    @ApiProperty({
        example: "Contado",
        description: "Tipo de pago: Contado o Credito",
        required: false
    })
    @IsOptional()
    @IsString()
    tipopago?: string

    @ApiProperty({
        example: "1",
        description: "Número de cuotas (si tipopago=Credito)",
        required: false
    })
    @IsOptional()
    @IsString()
    numcuotas?: string

    @ApiProperty({
        example: ["25/06/2026"],
        description: "Fechas de cuotas",
        required: false,
        type: [String]
    })
    @IsOptional()
    @IsArray()
    fecha_cuota?: string[]

    @ApiProperty({
        example: ["100.00"],
        description: "Montos de cuotas",
        required: false,
        type: [String]
    })
    @IsOptional()
    @IsArray()
    cuotas?: string[]

    @ApiProperty({
        example: "0",
        description: "Descuento global en monto (S/)",
        required: false
    })
    @IsOptional()
    @IsString()
    descuentoGlobalpos?: string

    @ApiProperty({
        example: "0",
        description: "Descuento global en porcentaje (%)",
        required: false
    })
    @IsOptional()
    @IsString()
    descuentoGlobalPpos?: string

    @ApiProperty({
        example: "%",
        description: "Tipo de descuento global: % o S/",
        required: false
    })
    @IsOptional()
    @IsString()
    tipo_desc?: string

    @ApiProperty({
        example: "1",
        description: "Tipo de cambio (si moneda es USD)",
        required: false
    })
    @IsOptional()
    @IsString()
    tipo_cambio?: string

    @ApiProperty({
        description: "Datos del cliente"
    })
    @ValidateNested()
    @Type(() => ClienteDto)
    cliente!: ClienteDto

    @ApiProperty({
        description: "Lista de items del comprobante",
        type: [ItemComprobanteDto]
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItemComprobanteDto)
    items!: ItemComprobanteDto[]

    @ApiProperty({
        description: "Datos de detracción (opcional)",
        required: false
    })
    @IsOptional()
    @ValidateNested()
    @Type(() => DetraccionDto)
    detraccion?: DetraccionDto
}