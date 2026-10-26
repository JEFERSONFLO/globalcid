import { IsNotEmpty, Length, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ValidateRucDto {
    @ApiProperty({
        example: '20612345679',
        description: 'Número de RUC a validar',
    })
    @IsNotEmpty({ message: 'El RUC es obligatorio' })
    @IsString()
    @Length(11, 11, { message: 'El RUC debe tener 11 dígitos' })
    @Matches(/^\d+$/, { message: 'El RUC solo puede contener números' })
    ruc!: string;
}
