import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

export type StaffRoleStatusFilter = 'active' | 'inactive';

export class ListStaffRolesQueryDto {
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
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(['active', 'inactive'])
  status?: StaffRoleStatusFilter;
}

export interface StaffRoleListQuery {
  page: number;
  limit: number;
  search?: string;
  status?: StaffRoleStatusFilter;
}

export interface StaffPermissionItem {
  id: string;
  key: string;
  name: string;
  description: string;
  category: 'NONE' | 'READ' | 'WRITE' | 'DELETE';
  assigned: boolean;
}

export interface StaffPermissionModule {
  id: string;
  key: string;
  name: string;
  description: string;
  permissions: StaffPermissionItem[];
}

export interface StaffRoleSummary {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isProtected: boolean;
  permissionCount: number;
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StaffRoleDetail extends StaffRoleSummary {
  modules: StaffPermissionModule[];
}

export interface StaffRolesPage {
  items: StaffRoleSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  totals: {
    active: number;
    inactive: number;
    custom: number;
    assignedUsers: number;
  };
}

export class CreateStaffRoleDto {
  @Transform(({ value }) => String(value).trim().replace(/\s+/g, ' '))
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @IsOptional()
  @ValidateIf((_object, value) => value !== null)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  description?: string | null;

  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}

export class UpdateStaffRoleDto {
  @IsOptional()
  @Transform(({ value }) => String(value).trim().replace(/\s+/g, ' '))
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name?: string;

  @IsOptional()
  @ValidateIf((_object, value) => value !== null)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  )
  @IsString()
  @MaxLength(240)
  description?: string | null;
}

export class ReplaceStaffRolePermissionsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  permissionIds!: string[];
}

export interface ReplaceStaffRolePermissionsResult {
  role: StaffRoleDetail;
  affectedAccounts: number;
  revokedSessions: number;
}
