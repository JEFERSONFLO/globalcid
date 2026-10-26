import { ApiProperty, PartialType } from '@nestjs/swagger';
import { BusStatus, VehicleTypeCompany } from 'generated/prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
class CreateBusSeatDto {
    @ApiProperty({
        example: 'seat-1',
        description: 'ID del asiento en la base de datos (svgSeatId)'
    })
    @IsString()
    seatSvgId!: string;

    @ApiProperty({
        example: 'CONDUCTOR',
        description: 'Nombre asignado al asiento'
    })
    @IsString()
    name!: string;
}


export class CreateBusDto {
    @ApiProperty({ example: 'Mercedes-Benz', description: 'Marca del bus' })
    @IsString()
    brand!: string;

    @ApiProperty({ example: 'Tourismo 500', description: 'Modelo del bus' })
    @IsString()
    model!: string;

    @ApiProperty({ example: 'ABC-123', description: 'Placa única del bus' })
    @IsString()
    plate!: string;

    @ApiProperty({ example: 2, description: 'Número de pisos del bus' })
    @IsNumber()
    floors!: number;

    @ApiProperty({ example: 50, description: 'Número total de asientos' })
    @IsNumber()
    seatsTotal!: number;

    @ApiProperty({
        example: 'b12a4d2f-9334-42f8-a01c-8b876cbe3f90',
        description: 'ID de la ruta asociada',
    })
    @IsString()
    routeId!: string;
    @ApiProperty({
        example: false,
        description: 'Indica si el bus permite transportar paquetes',
        default: false,
    })
    @IsBoolean()
    @IsOptional()
    allowPackages?: boolean;

    /*     @ApiProperty({
            example: 500.5,
            description: 'Peso máximo permitido para paquetes en kilogramos',
            required: false,
        })
        @IsNumber()
        @IsOptional()
        maxWeight?: number; */

    @ApiProperty({
        example: '2m x 1.5m x 1m',
        description: 'Tamaño máximo permitido para paquetes',
        required: false,
    })
    @IsString()
    @IsOptional()
    maxSize?: string;
    /* CAPACIDAD TOTAL DEL VEHÍCULO */

    @ApiProperty({
        example: 1000000,
        description: 'Capacidad máxima de carga del vehículo en gramos',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    cargoMaxWeight?: number;

    @ApiProperty({
        example: 3000,
        description: 'Largo máximo del área de carga en milímetros',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    cargoMaxLength?: number;

    @ApiProperty({
        example: 2000,
        description: 'Ancho máximo del área de carga en milímetros',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    cargoMaxWidth?: number;

    @ApiProperty({
        example: 2000,
        description: 'Alto máximo del área de carga en milímetros',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    cargoMaxHeight?: number;

    /* LÍMITES POR PAQUETE */

    @ApiProperty({
        example: 25000,
        description: 'Peso máximo permitido por paquete en gramos',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    packageMaxWeight?: number;

    @ApiProperty({
        example: 2000,
        description: 'Largo máximo permitido por paquete en milímetros',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    packageMaxLength?: number;

    @ApiProperty({
        example: 1500,
        description: 'Ancho máximo permitido por paquete en milímetros',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    packageMaxWidth?: number;

    @ApiProperty({
        example: 1000,
        description: 'Alto máximo permitido por paquete en milímetros',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    packageMaxHeight?: number;

    @ApiProperty({
        example: 3.50,
        description: 'Precio por kilogramo de encomienda',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    packagePricePerKg?: number;

    @ApiProperty({
        example: 120.00,
        description: 'Precio por metro cúbico de encomienda',
        required: false,
    })
    @IsNumber()
    @IsOptional()
    packagePricePerM3?: number;



    @ApiProperty({
        example: 'Clasico',
        description: 'el typo al que pertenece',
        required: true,
    })
    @IsString()

    type!: string;
    @ApiProperty({
        example: 'Automovil',
        description: 'el tipo de vehiculo',
        required: true,
    })
    @IsString()
    vehicleType!: VehicleTypeCompany;


    @ApiProperty({
        example: 'b12a4d2f-9334-42f8-a01c-8b876cbe3f90',
        description: 'ID del layout SVG que usa el bus',
    })
    @IsString()
    svgLayoutId!: string;

    @ApiProperty({
        type: [CreateBusSeatDto],
        description: 'Array de asignaciones de asientos con sus nombres',
        required: false,
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateBusSeatDto)
    @IsOptional()
    seatAssignments?: CreateBusSeatDto[];
}





export class EditBusDto extends PartialType(CreateBusDto) { }
export class BusServiceItem {
    @ApiProperty({ example: 'c2b9e2a3-51c8-4a5d-bc9a-5a6bdfc69d55', description: 'ID del servicio' })
    @IsString()
    serviceId!: string;
}

export class CreateBusServiceDto {
    @ApiProperty({
        example: 'c2b9e2a3-51c8-4a5d-bc9a-5a6bdfc69d55',
        description: 'Identificador único del bus',
    })
    @IsString()
    idBus!: string;

    @ApiProperty({
        type: [BusServiceItem],
        description: 'Lista de IDs de servicios a asignar al bus',
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BusServiceItem)
    services!: BusServiceItem[];
}



export class CreateServiceDto {
    @ApiProperty({ example: 'WiFi', description: 'Nombre del servicio' })
    @IsString()
    name!: string;

    @ApiProperty({ example: 'Servicio de Internet inalámbrico para los pasajeros', description: 'Descripción del servicio', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ example: 'wifi_icon', description: 'Nombre del ícono del servicio', required: false })
    @IsOptional()
    @IsString()
    icon?: string;
}


export class ChangeBusStatusDto {
    @ApiProperty({ enum: BusStatus, description: 'Nuevo estado del bus' })
    @IsEnum(BusStatus)
    status!: BusStatus;
}
