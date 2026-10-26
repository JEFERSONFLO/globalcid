import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class AccountDto {
  @ApiProperty({ example: '52357412' })
  @Optional()
  phone!: string;
  @ApiProperty({})
  @Optional()
  email!: string;
}
