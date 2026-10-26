import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreditType } from 'generated/prisma/client';
import { IsOptional, IsEnum, IsNumber } from 'class-validator';

export class CreditsDto {
  @ApiPropertyOptional({
    description: 'Cantidad de créditos',
    example: 100,
    type: Number,
  })
  @IsOptional()
  @IsNumber()
  amount!: number;

  @ApiPropertyOptional({
    description: 'Tipo de crédito',
    enum: CreditType,
    example: CreditType.Recharge,
  })
  @IsOptional()
  @IsEnum(CreditType)
  type?: CreditType;
}
