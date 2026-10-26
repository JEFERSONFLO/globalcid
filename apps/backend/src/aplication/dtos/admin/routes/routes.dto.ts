import { ApiProperty } from "@nestjs/swagger";
import { RouteType, ScheduleType } from 'generated/prisma/client';
import { IsArray, IsEnum, IsString } from "class-validator";


export class CreateRoutes {
    @ApiProperty({
        example: 'Ruta Lima - Cusco',
        description: 'Nombre de la ruta'
    })
    @IsString()
    name!: string;

    @ApiProperty({
        example: 'Lima',
        description: 'Ciudad de origen'
    })
    @IsString()
    origin!: string;

    @ApiProperty({
        example: 'Cusco',
        description: 'Ciudad de destino'
    })
    @IsString()
    destination!: string;

    @ApiProperty({
        example: ['AUTO', 'BUS'],
        enum: RouteType,
        isArray: true,
        description: 'Tipos de transporte permitidos en la ruta'
    })
    @IsArray()
    @IsEnum(RouteType, { each: true })
    routeTypes!: RouteType[];

    @ApiProperty({
        example: ['RAPIDA', 'PROGRAMADA'],
        enum: ScheduleType,
        isArray: true,
        description: 'Tipos de programación de la ruta'
    })
    @IsArray()
    @IsEnum(ScheduleType, { each: true })
    scheduleTypes!: ScheduleType[];
}
