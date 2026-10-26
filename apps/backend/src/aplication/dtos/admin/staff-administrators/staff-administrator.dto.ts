import { Transform, Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Status } from 'generated/prisma/enums';

export class ListStaffAdministratorsQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsUUID()
  roleId?: string;
}

export interface StaffAdministratorListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: Status;
  roleId?: string;
}

export interface StaffAdministratorRole {
  id: string;
  name: string;
}

export interface StaffAdministratorSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: Status;
  role: StaffAdministratorRole;
  lastLogin: string | null;
  createdAt: string;
}

export interface StaffAdministratorListResult {
  data: StaffAdministratorSummary[];
  meta: {
    total: number;
    page: number;
    limit: number;
    lastPage: number;
  };
}

export class CreateStaffAdministratorDto {
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email!: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^\d{9}$/)
  phone?: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/)
  password!: string;

  @IsString()
  @IsNotEmpty()
  confirmPassword!: string;

  @IsUUID()
  staffRoleId!: string;
}

export class UpdateStaffAdministratorDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  firstName?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  lastName?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^\d{9}$/)
  phone?: string;
}

export class ChangeStaffAdministratorRoleDto {
  @IsUUID()
  staffRoleId!: string;
}

export class ReactivateStaffAdministratorDto {
  @IsUUID()
  staffRoleId!: string;
}
