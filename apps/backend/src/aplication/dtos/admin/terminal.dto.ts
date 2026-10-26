import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsNumber, IsArray, IsIn } from 'class-validator';

export class CreateTerminalDto {
    @ApiProperty({ description: 'Código de la terminal', example: '0001' })
    @IsString()
    codigo!: string;

    @ApiProperty({ description: 'Nombre de la terminal', example: 'SUCURSAL PRINCIPAL' })
    @IsString()
    nombre!: string;

    @ApiPropertyOptional({ description: 'Dirección de la terminal', example: 'AV. LOS OLIVOS 123' })
    @IsString()
    @IsOptional()
    direccion?: string;

    @ApiPropertyOptional({ description: 'País', example: 'PERU' })
    @IsString()
    @IsOptional()
    pais?: string;

    @ApiPropertyOptional({ description: 'Departamento', example: 'AMAZONAS' })
    @IsString()
    @IsOptional()
    departamento?: string;

    @ApiPropertyOptional({ description: 'Provincia', example: 'CHACHAPOYAS' })
    @IsString()
    @IsOptional()
    provincia?: string;

    @ApiPropertyOptional({ description: 'Distrito', example: 'CHACHAPOYAS' })
    @IsString()
    @IsOptional()
    distrito?: string;

    @ApiPropertyOptional({ description: 'Código ubigeo', example: '010101' })
    @IsString()
    @IsOptional()
    ubigeo?: string;

    @ApiPropertyOptional({ description: 'Teléfono', example: '999888777' })
    @IsString()
    @IsOptional()
    telefono?: string;

    @ApiPropertyOptional({ description: 'Correo electrónico', example: 'empresa@gmail.com' })
    @IsString()
    @IsOptional()
    correo?: string;

    @ApiProperty({ description: 'ID de la empresa', example: 1 })
    @IsNumber()
    id_empresa!: number;

    @ApiPropertyOptional({ description: 'Series de comprobantes' })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    serie?: string[];

    @ApiPropertyOptional({ description: 'Correlativos de comprobantes' })
    @IsArray()
    @IsNumber({}, { each: true })
    @IsOptional()
    ccorrelativo?: number[];

    @ApiPropertyOptional({ description: 'Tipos de comprobante' })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    tipocomp?: string[];
}



export class UpdateTerminalDto {
    @ApiPropertyOptional({ description: 'Nombre de la terminal', example: 'Terminal Norte' })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional({ description: 'Dirección de la terminal', example: 'Av. Central 123' })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiPropertyOptional({ description: 'Ciudad de la terminal', example: 'Lima' })
    @IsString()
    @IsOptional()
    city?: string;

    @ApiPropertyOptional({ description: 'Teléfono de contacto', example: '+51 987654321' })
    @IsString()
    @IsOptional()
    phone?: string;
}

/** DELETED solo puede establecerse mediante DELETE logico. */
export class ChangeTerminalStatusDto {
    @ApiProperty({ enum: ['ACTIVE', 'INACTIVE'] })
    @IsIn(['ACTIVE', 'INACTIVE'])
    status!: 'ACTIVE' | 'INACTIVE';
}
