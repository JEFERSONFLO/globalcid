import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsPositive } from 'class-validator';

export class CreateCreditPlanDto {
    @ApiProperty({ example: 'Plan Básico' })
    @IsString()
    name!: string;

    @ApiProperty({ example: 'Ideal para empezar' })
    @IsString()
    description!: string;

    @ApiProperty({ example: 100 })
    @IsNumber()
    @IsPositive()
    credits!: number;

    @ApiProperty({ example: 19.99 })
    @IsNumber()
    @Min(0)
    price!: number;
}
