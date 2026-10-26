import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, Matches } from 'class-validator';

export class CreateProvisorDto {
  @ApiProperty({
    example: 'test_v',
    description: 'Subdomain del tenant a crear',
  })
  @IsString()
  @MinLength(3)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'subdomain must contain only lowercase letters, numbers and hyphens',
  })
  subdomain!: string;
}