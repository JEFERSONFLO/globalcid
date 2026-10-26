import { ApiProperty } from '@nestjs/swagger';
import { RouteType } from 'generated/prisma/client';
import { IsEnum, IsString } from 'class-validator';

export class createTypeRoutes {
    @ApiProperty({
        example: 'id de la ruta ya creada',
        description: 'uuid'
    })
    @IsString()
    idRoute!: string
    @ApiProperty({
        example: 'Bus - Auto',
        description: 'AUTO, BUS',
    })
    @IsEnum(RouteType)
    type!: RouteType;
}