import { IsNumber, IsString, IsOptional, Min, IsPositive } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AgregarCarritoDto {
    /*     @ApiProperty({ example: 17, description: 'ID del producto' })
        @IsNumber()
        @IsPositive()
        idProducto!: number;
     */
    @ApiProperty({ example: "SERVICIO DE TRANSPORTE DE PASAJEROS", description: 'descripcion del servicio' })
    @IsString()
    name_description!: string;
    @ApiProperty({ example: 2, description: 'Cantidad a agregar' })
    @IsNumber()
    @IsPositive()
    cantidad!: number;

    @ApiProperty({ example: 12.50, description: 'Precio unitario (con IGV)' })
    @IsNumber()
    @IsPositive()
    precio_unitario!: number;

    @ApiPropertyOptional({ example: 'PEN', description: 'Moneda: PEN o USD', default: 'PEN' })
    @IsString()
    @IsOptional()
    moneda?: string;

    @ApiPropertyOptional({ example: 1, description: 'ID de id_parent' })
    @IsString()
    @IsOptional()
    id_parent?: string;

    @ApiPropertyOptional({ example: '10', description: '10=Gravado, 20=Exonerado, 30=Inafecto' })
    @IsString()
    @IsOptional()
    codigoafectacion?: string;

    @ApiPropertyOptional({ example: 0, description: 'ICBPER (impuesto bolsas plásticas)', default: 0 })
    @IsNumber()
    @Min(0)
    @IsOptional()
    icbper?: number;
}