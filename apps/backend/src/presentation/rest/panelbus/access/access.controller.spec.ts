import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AccessController } from './access.controller';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyAdminRoleGuard } from 'src/presentation/rest/common/guards/pabelbus/company-admin-role.guard';

describe('AccessController — autorización por ruta', () => {
  it.each([
    'roles',
    'createRole',
    'permissions',
    'assignPermission',
    'roledetele',
  ])('%s requiere sesion Bus y rol ADMIN', (methodName) => {
    const handler = Object.getOwnPropertyDescriptor(AccessController.prototype, methodName)?.value;
    expect(handler).toBeDefined();
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
      AdmincompanyTenantJwtGuard,
      CompanyAdminRoleGuard,
    ]);
  });

  it('myAccess sigue disponible para todos los usuarios autenticados', () => {
    const handler = AccessController.prototype.myAccess;
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
      AdmincompanyTenantJwtGuard,
    ]);
  });
});
