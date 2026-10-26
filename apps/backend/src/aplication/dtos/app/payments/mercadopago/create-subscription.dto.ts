import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsUUID } from 'class-validator';

export class SubscriptionPaymentDto {
  @ApiProperty({
    description: 'Email del usuario que realiza el pago',
    example: 'test_user_6964124781888157404@testuser.com'
  })
  @IsString()
  payer_email!: string;

  @ApiProperty({
    description: 'ID de la suscripción',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsNumber()

  subscriptionId!: number;
}