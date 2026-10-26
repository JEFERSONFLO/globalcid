import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
    IsBoolean,
    IsEmail,
    IsNumber,
    IsOptional,
    IsString,
    MinLength,
    IsIn,
} from "class-validator";
import { Type, Transform } from "class-transformer";

export class UpdateEmpresaDto {

    @ApiProperty({ example: 1, description: "ID de la sucursal" })
    @Type(() => Number)
    @IsNumber()
    id_sucursal!: number;

    @ApiPropertyOptional({ example: "20601234567" })
    @IsOptional()
    @IsString()
    ruc?: string;

    @ApiPropertyOptional({ example: "EMPRESA SAC" })
    @IsOptional()
    @IsString()
    razon_social?: string;

    @ApiPropertyOptional({ example: "Mi Empresa" })
    @IsOptional()
    @IsString()
    nombre_comercial?: string;

    @ApiPropertyOptional({ example: "Av. Lima 123" })
    @IsOptional()
    @IsString()
    direccion?: string;

    @ApiPropertyOptional({ example: "999888777" })
    @IsOptional()
    @IsString()
    telefono?: string;

    @ApiPropertyOptional({ example: "PE" })
    @IsOptional()
    @IsString()
    pais?: string;

    @ApiPropertyOptional({ example: "Lima" })
    @IsOptional()
    @IsString()
    departamento?: string;

    @ApiPropertyOptional({ example: "Lima" })
    @IsOptional()
    @IsString()
    provincia?: string;

    @ApiPropertyOptional({ example: "Miraflores" })
    @IsOptional()
    @IsString()
    distrito?: string;

    @ApiPropertyOptional({ example: "150122" })
    @IsOptional()
    @IsString()
    ubigeo?: string;

    @ApiPropertyOptional({ example: "usuario_sol" })
    @IsOptional()
    @IsString()
    usuario_sol?: string;

    @ApiPropertyOptional({ example: "clave_sol_123" })
    @IsOptional()
    @IsString()
    clave_sol?: string;

    @ApiPropertyOptional({ example: "CLAVE_CERT_123" })
    @IsOptional()
    @IsString()
    clave_certificado?: string;

    @ApiPropertyOptional({ example: "certificado.pfx" })
    @IsOptional()
    @IsString()
    certificado?: string;

    @ApiPropertyOptional({ example: "s", description: "enum('s','n')" })
    @IsOptional()
    @IsIn(["s", "n"])
    @Transform(({ value }) => (value === true || value == 1) ? "s" : value === false || value == 0 ? "n" : value)
    afectoigv?: "s" | "n";

    @ApiPropertyOptional({ example: "ventas@empresa.com" })
    @IsOptional()
    @IsEmail()
    correo_ventas?: string;

    @ApiPropertyOptional({ example: "soporte@empresa.com" })
    @IsOptional()
    @IsEmail()
    correo_soporte?: string;

    @ApiPropertyOptional({ example: "smtp.gmail.com" })
    @IsOptional()
    @IsString()
    servidor?: string;

    @ApiPropertyOptional({ example: "password123" })
    @IsOptional()
    @IsString()
    contrasena?: string;

    @ApiPropertyOptional({ example: 587 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    puerto?: number;

    @ApiPropertyOptional({ example: "tls" })
    @IsOptional()
    @IsString()
    seguridad?: string;

    @ApiPropertyOptional({ example: "smtp" })
    @IsOptional()
    @IsString()
    tipo_envio?: string;

    @ApiPropertyOptional({ example: "logo.png" })
    @IsOptional()
    @IsString()
    logo?: string;

    @ApiPropertyOptional({ example: 18 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    igv?: number;

    @ApiPropertyOptional({ example: "client_123" })
    @IsOptional()
    @IsString()
    client_id?: string;

    @ApiPropertyOptional({ example: "secret_123" })
    @IsOptional()
    @IsString()
    secret_id?: string;

    @ApiPropertyOptional({ example: "https" })
    @IsOptional()
    @IsString()
    rseguridad?: string;

    @ApiPropertyOptional({ example: "public_key_xxx" })
    @IsOptional()
    @IsString()
    clavePublica?: string;

    @ApiPropertyOptional({ example: "private_key_xxx" })
    @IsOptional()
    @IsString()
    clavePrivada?: string;

    @ApiPropertyOptional({ example: "api_token_123456789" })
    @IsOptional()
    @IsString()
    @MinLength(10)
    claveapi?: string;

    @ApiPropertyOptional({ example: "s", description: "enum('s','n')" })
    @IsOptional()
    @IsIn(["s", "n"])
    @Transform(({ value }) => (value === true || value == 1) ? "s" : value === false || value == 0 ? "n" : value)
    caja?: "s" | "n";

    @ApiPropertyOptional({ example: "192.168.1.50" })
    @IsOptional()
    @IsString()
    ipimpresora?: string;

    @ApiPropertyOptional({ example: "EPSON TM-T20" })
    @IsOptional()
    @IsString()
    nombreimpresora?: string;

    @ApiPropertyOptional({ example: "ticket" })
    @IsOptional()
    @IsString()
    tipoimpresion?: string;

    @ApiPropertyOptional({ example: "admin" })
    @IsOptional()
    @IsString()
    rol?: string;

    @ApiPropertyOptional({ example: "s", description: "enum('s','n')" })
    @IsOptional()
    @IsIn(["s", "n"])
    @Transform(({ value }) => (value === true || value == 1) ? "s" : value === false || value == 0 ? "n" : value)
    multialmacen?: "s" | "n";

    @ApiPropertyOptional({ example: "s", description: "enum('s','n')" })
    @IsOptional()
    @IsIn(["s", "n"])
    conexion?: "s" | "n";
}