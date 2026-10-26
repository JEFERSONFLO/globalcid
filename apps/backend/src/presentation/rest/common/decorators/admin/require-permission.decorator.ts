import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { AdminJwtGuard } from '../../guards/admin/admin.guard';
import { AdminPermissionGuard } from '../../guards/admin/admin-permission.guard';

export const ADMIN_PERMISSION_KEY = 'admin_permission_key';
export const RequirePermissionAdmin = (permission: string) =>
  SetMetadata(ADMIN_PERMISSION_KEY, permission);

export const AdminAuthorized = (permission: string) =>
  applyDecorators(
    RequirePermissionAdmin(permission),
    UseGuards(AdminJwtGuard, AdminPermissionGuard),
  );
