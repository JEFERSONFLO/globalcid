// src/payroll/dto/create-payout.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsEnum,
  ValidateNested,
  IsObject,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ReceiverType {
  CBU = 'CBU',
  CVU = 'CVU',
  EMAIL = 'email',
}

export class ReceiverDto {
  @ApiProperty({ enum: ReceiverType })
  @IsEnum(ReceiverType)
  type!: ReceiverType;

  @ApiProperty({ example: '0001234567890123456789' })
  @IsString()
  @IsNotEmpty()
  value!: string;
}

export class PayoutTransactionDto {
  @ApiProperty({ example: 500.0 })
  @IsNumber()
  @IsNotEmpty()
  amount!: number;

  @ApiProperty({ example: 'PEN' })
  @IsString()
  @IsNotEmpty()
  currency_id!: string;

  @ApiProperty({ example: 'EMP-12345' })
  @IsString()
  @IsNotEmpty()
  external_id!: string;

  @ApiProperty({ example: 'Pago de nómina semanal' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ type: ReceiverDto })
  @IsObject()
  @ValidateNested()
  @Type(() => ReceiverDto)
  receiver!: ReceiverDto;
}

export class CreatePayoutBatchDto {
  @ApiProperty({ type: [PayoutTransactionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PayoutTransactionDto)
  transactions!: PayoutTransactionDto[];
}