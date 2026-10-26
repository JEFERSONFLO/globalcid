import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { DriverStatus } from 'generated/prisma/enums';

export class ListDriversQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;

  @IsOptional()
  @IsEnum(DriverStatus)
  status?: DriverStatus;
}

export interface DriverListItem {
  id: string;
  index_id: string | null;
  avatar: string | null;
  alias: string;
  createdAt: string;
  verifiedAt: string | null;
  reviewedBy: string | null;
  status: DriverStatus;
  user: {
    id: string;
    index_id: string;
    first_name: string;
    last_name: string;
    dni: string | null;
    avatar: string | null;
    created_at: string | null;
    is_driver: boolean;
    account: {
      email: string;
      phone: string | null;
    };
  };
  vehicles: Array<{ plate: string }>;
}

export interface DriverListResult {
  data: DriverListItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    lastPage: number;
  };
}
