import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class AssignPointDto {
    @ApiProperty({
        description: 'ID de la ruta',
        example: 'b1f4a68c-2b79-4d1e-a8a3-2f8a3bbf90d9',
    })
    @IsString()
    id!: string;

    @ApiProperty({
        description: 'Nombre de la calle de origen',
        example: 'Av. Arequipa',
    })
    @IsString()
    originStreetName?: string;

    @ApiProperty({
        description: 'Dirección exacta de origen',
        example: 'Av. Arequipa 1234, Lima',
    })
    @IsString()
    originAddress?: string;

    @ApiProperty({
        description: 'Nombre de la calle de destino',
        example: 'Jr. Lampa',
    })
    @IsString()
    destinationStreetName?: string;

    @ApiProperty({
        description: 'Dirección exacta de destino',
        example: 'Jr. Lampa 567, Lima',
    })
    @IsString()
    destinationAddress?: string;
}
