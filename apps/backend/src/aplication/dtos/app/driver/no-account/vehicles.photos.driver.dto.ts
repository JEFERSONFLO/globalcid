import { ApiProperty } from "@nestjs/swagger";
import { VehiclePhotoType } from 'generated/prisma/client';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsOptional, IsString, IsUrl } from "class-validator";

export class GaleryPhotosDto {
    @ApiProperty({
        description: 'Uuid del usuario',
        example: 'd09854f0-ac1b-4b86-b611-d75aa1fa1a87',
    })
    @IsString()
    @IsOptional()
    driverId?: string;

    @IsOptional()
    @IsString()
    vehicleId?: string;

    @ApiProperty({
        description: 'URL pública de la foto a agregar',
        example: 'https://.../foto1.jpg',
    })
    @IsOptional()
    @IsUrl()
    url?: string;


    @ApiProperty({
        description: 'Tipo de foto a subir',
        enum: VehiclePhotoType,
        example: VehiclePhotoType.FRONT,
    })
    @IsEnum(VehiclePhotoType)
    type!: VehiclePhotoType;
}
