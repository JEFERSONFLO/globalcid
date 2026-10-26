import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { CompanyAdminRoleGuard } from './company-admin-role.guard';

const activeAdmin = {
  id: 'user-admin',
  companyId: 'company-a',
  isActive: true,
  role: { name: 'ADMIN', companyId: null, isActive: true },
};

function context(user?: unknown): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as ExecutionContext;
}

describe('CompanyAdminRoleGuard — administración de roles y permisos', () => {
  const guard = new CompanyAdminRoleGuard();

  it('permite ADMIN activo con rol global', () => {
    expect(guard.canActivate(context(activeAdmin))).toBe(true);
  });

  it('permite ADMIN activo con rol de su propia empresa', () => {
    expect(guard.canActivate(context({
      ...activeAdmin,
      role: { ...activeAdmin.role, companyId: 'company-a' },
    }))).toBe(true);
  });

  it.each(['SUBADMIN', 'COLLABORATOR', 'EMPLOYEE'])(
    'rechaza usuarios con rol %s', (name) => {
      expect(() => guard.canActivate(context({
        ...activeAdmin,
        role: { ...activeAdmin.role, name },
      }))).toThrow(ForbiddenException);
    },
  );

  it('rechaza un rol ADMIN de otra empresa', () => {
    expect(() => guard.canActivate(context({
      ...activeAdmin,
      role: { ...activeAdmin.role, companyId: 'company-b' },
    }))).toThrow(ForbiddenException);
  });

  it('rechaza usuarios inactivos y roles inactivos', () => {
    expect(() => guard.canActivate(context({ ...activeAdmin, isActive: false })))
      .toThrow(ForbiddenException);
    expect(() => guard.canActivate(context({
      ...activeAdmin,
      role: { ...activeAdmin.role, isActive: false },
    }))).toThrow(ForbiddenException);
  });

  it('rechaza solicitudes sin usuario, sin rol o sin empresa', () => {
    expect(() => guard.canActivate(context())).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context({ ...activeAdmin, role: null })))
      .toThrow(ForbiddenException);
    expect(() => guard.canActivate(context({ ...activeAdmin, companyId: undefined })))
      .toThrow(ForbiddenException);
  });
});
