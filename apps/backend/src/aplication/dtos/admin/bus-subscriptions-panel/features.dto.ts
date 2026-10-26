import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';

export class Feature {
  @ApiProperty({
    description: 'Identificador único del registro (UUID).',
    example: 'b7d9f3a1-9b62-4e33-8f6c-7e6b3d9a0f20',
    required: false,
  })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({
    description: 'Nombre del elemento o entidad.',
    example: 'Plan Básico',
  })
  @IsString()
  name!: string;

  @ApiProperty({
    description: 'Descripción detallada del elemento o entidad.',
    example: 'Incluye acceso básico al panel de gestión de vehículos.',
  })
  @IsString()
  description!: string;
}

export class CreateFeaturesDto {
  @ApiProperty({
    description: 'Uno o varios elementos a crear.',
    type: [Feature],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Feature)
  features!: Feature[];
}
