import { ApiProperty, PartialType } from '@nestjs/swagger';

import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CompanyType, PlanBillingType } from 'generated/prisma/client';

export class CreateBusPanelPlanDto {
  @ApiProperty({
    example: 'Plan basico',
    description: 'Nombre del plan (BASICO, PROFESIONAL o ILIMITADO)',
  })
  @IsString()
  name!: string;
  @ApiProperty({
    type: Number,
    example: 50,
    description: 'Número máximo de vehículos permitidos',
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  maxVehicles?: number | null;

  @ApiProperty({
    type: Boolean,
    example: false,
    description: 'Indica si el plan tiene vehículos ilimitados',
  })
  @IsBoolean()
  unlimitedVehicles!: boolean;
  @ApiProperty({
    type: Number,
    example: 129.99,
    description: 'Costo del plan en dólares',
  })
  @IsNumber()
  cost!: number;

  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'Indica si el plan tiene modalidad mensual disponible',
  })
  @IsBoolean()
  hasMonthly!: boolean;
  @ApiProperty({
    example: 'Descripcion del plan',
    description: 'Descripcion del plan',
  })
  @IsString()
  description!: string;
  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'Indica si el plan tiene modalidad anual disponible',
  })
  @IsBoolean()
  hasAnnual!: boolean;

  @ApiProperty({
    type: Number,
    required: false,
    example: 10,
    description: 'Descuento aplicado en porcentaje (opcional)',
  })
  @IsOptional()
  @IsNumber()
  discount?: number;

  @ApiProperty({
    type: Number,
    required: false,
    example: 10,
    description: 'Comision por viaje realizado',
  })
  @IsOptional()
  @IsNumber()
  commissionRate!: number;
  @ApiProperty({
    example: CompanyType.EMPRESA,
    enum: CompanyType,
    description: 'Tipo de empresa: EMPRESA o INDEPENDIENTE',
  })
  @IsEnum(CompanyType)
  type!: CompanyType;

  @ApiProperty({
    example: PlanBillingType.COMMISSION,
    enum: PlanBillingType,
    description: 'Tipo de billingType: SUBSCRIPTION o COMMISSION',
  })
  @IsEnum(PlanBillingType)
  billingType!: PlanBillingType;
}
export class UpdateBusPanelPlanDto extends PartialType(CreateBusPanelPlanDto) { }