import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min } from 'class-validator';
export interface MercadoPagoPayment {
  id: string;
  quantity: number;
}

export class MercadoPagoPaymentDto {
  @ApiProperty({
    example: 'pkg_123',
    description: 'Identificador interno del paquete',
  })
  @IsString()
  id!: string;
  @ApiProperty({
    example: 50,
    description: 'cantidad de paquetes',
  })
  @IsNumber()
  @Min(1)
  quantity!: number;
}
