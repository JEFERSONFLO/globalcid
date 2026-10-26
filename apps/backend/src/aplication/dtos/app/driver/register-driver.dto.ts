import { DocumentType, VehicleType }  from 'generated/prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsString,
  IsNumber,
  IsDateString,
  IsUrl,
  Length,
  IsArray,
  IsOptional,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
  IsEmail,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SeatDto } from './no-account/register-seat.dto';

export class UserRegisterDto {
  @ApiProperty({
    description: 'Nombre del conductor',
    example: 'Juan',
  })
  @IsString()
  @Length(2, 50)
  first_name!: string;

  @ApiProperty({
    description: 'Apellido del conductor',
    example: 'Pérez',
  })
  @IsString()
  @Length(2, 50)
  last_name!: string;

  @ApiProperty({
    description: 'Número de teléfono del conductor',
    example: '+573001112233',
  })
  @IsString()
  @Length(7, 20)
  phone!: string;

  @ApiProperty({
    description: 'Correo electrónico del conductor',
    example: 'juanperez@mail.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Contraseña de acceso',
    example: 'MiC0ntr4s3ñ4!',
  })
  @IsString()
  @Length(6, 100)
  password!: string;
}

export class RegisterDriverDto {
  @ApiProperty({
    description: 'Tipo de documento del conductor',
    enum: DocumentType,
    example: DocumentType.DNI,
  })
  @IsEnum(DocumentType)
  typeDocument!: DocumentType;

  @ApiProperty({
    description: 'Número del documento de identidad del conductor',
    example: '12345678',
  })
  @IsString()
  @Length(6, 20)
  documentNumber!: string;
  @ApiProperty({
    description: 'Marca  vehículo',
    example: 'Toyota',
  })
  @IsString()
  brand!: string;
  @ApiProperty({
    description: 'Modelo del vehículo',
    example: 'Yaris 2021',
  })
  @IsString()
  model!: string;

  @ApiProperty({
    description: 'Número de placa del vehículo',
    example: 'ABC-123',
  })
  @IsString()
  @Length(5, 10)
  plate!: string;

  @ApiProperty({
    description: 'Fecha de vencimiento del SOAT en formato ISO',
    example: '2025-12-31',
  })
  @IsDateString()
  soatValidUntil!: string;

  @ApiProperty({
    description: 'color de vehiculo',
    examples: {
      white: { summary: 'Blanco', value: 'white' },
      rojoHex: { summary: 'Rojo (hex)', value: '#c41a1a' },
    },
  })
  @IsString()
  color!: string;
  @ApiProperty({
    description: 'Número de asientos disponibles en el vehículo',
    example: 4,
  })
  @IsNumber()
  seats!: number;

  @ApiProperty({
    description: 'Número de la licencia de conducir',
    example: 'B12345678',
  })
  @IsString()
  licenseNumber!: string;
  @ApiProperty({
    description: 'Tipo de vehículo (auto, bus, van, etc.)',
    enum: VehicleType,
    example: VehicleType.Auto,
  })
  @IsEnum(VehicleType)
  type!: VehicleType;

  @ApiProperty({
    description: 'Número de pisos del vehículo (opcional)',
    example: 1,
    required: false,
  })
  @IsNumber()
  floors?: number;

  @ApiProperty({
    description: 'Lista de asientos del vehículo',
    type: [SeatDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SeatDto)
  seatsInfo!: SeatDto[];
}


export class RoutesDriver {
  @ApiProperty({
    description: 'ID del conductor',
    example: '5a16e911-01fd-4bdd-9ec4-4e7485ce675f',
  })
  @IsString()
  @IsOptional()
  driverId?: string;
  @ApiProperty({
    description:
      'Lista de rutas seleccionadas por el conductor (mínimo 1, máximo 3)',
    example: ['abc123', 'def456'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  @IsString({ each: true })
  routerId!: string[];
}
