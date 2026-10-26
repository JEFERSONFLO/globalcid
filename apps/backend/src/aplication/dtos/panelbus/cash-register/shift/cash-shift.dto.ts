import { IsEnum, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';

const MONEY = /^\d{1,10}(?:\.\d{1,2})?$/;

export class OpenCashShiftDto {
  @IsUUID()
  cashRegisterId!: string;

  @IsString()
  @Matches(MONEY, { message: 'El fondo inicial debe ser un monto en soles con hasta dos decimales.' })
  openingAmount!: string;
}

export enum CashMovementTypeInput {
  IN = 'IN',
  OUT = 'OUT',
}

export class AddCashMovementDto {
  @IsEnum(CashMovementTypeInput)
  type!: CashMovementTypeInput;

  @IsString()
  @Matches(MONEY, { message: 'El importe debe ser un monto en soles con hasta dos decimales.' })
  amount!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  concept!: string;
}

export class CloseCashShiftDto {
  @IsString()
  @Matches(MONEY, { message: 'El efectivo contado debe ser un monto en soles con hasta dos decimales.' })
  countedAmount!: string;
}
