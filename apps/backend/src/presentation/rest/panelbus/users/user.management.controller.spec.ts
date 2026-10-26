import { GUARDS_METADATA } from '@nestjs/common/constants';
import { UserManagementController } from './user.management.controller';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyAdminRoleGuard } from 'src/presentation/rest/common/guards/pabelbus/company-admin-role.guard';
import { CompanyUserManagementGuard } from 'src/presentation/rest/common/guards/pabelbus/company-user-management.guard';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';

describe('Creación de usuarios Bus — autorización', () => {
  it('solo permite la creación después de sesión Bus y guard ADMIN', () => {
    const handler = UserManagementController.prototype.create;
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
      AdmincompanyTenantJwtGuard,
      CompanyAdminRoleGuard,
    ]);
  });

  it('consulta, edición y cambio de estado requieren sesión Bus y permiso específico (o ADMIN)', () => {
    for (const [handler, key] of [
      [UserManagementController.prototype.adminAll, 'view_users_admin'],
      [UserManagementController.prototype.update, 'update.admin.users'],
      [UserManagementController.prototype.DisableEnable, 'admin.changeStatus'],
    ] as const) {
      expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
        AdmincompanyTenantJwtGuard, CompanyUserManagementGuard,
      ]);
      expect(Reflect.getMetadata(PERMISSION_KEY, handler)).toBe(key);
    }
  });
});
