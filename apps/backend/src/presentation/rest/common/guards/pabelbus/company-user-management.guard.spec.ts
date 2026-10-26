const mockPrisma = {
  companyUser: { findFirst: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));

import { ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CompanyUserManagementGuard } from './company-user-management.guard';

const activeUser = {
  id: 'subadmin-a', companyId: 'company-a', isActive: true,
  role: { id: 'role-a', name: 'SUBADMIN', companyId: 'company-a', isActive: true },
};

const guard = new CompanyUserManagementGuard(new Reflector());
function context(_permission: string, user: unknown = activeUser, id = 'user-a'): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ user, params: { id } }) }),
    getHandler: () => ({}) as never,
    getClass: () => ({}) as never,
  } as unknown as ExecutionContext;
}

describe('CompanyUserManagementGuard — permisos delegados', () => {
  let reflector: jest.SpyInstance;
  beforeEach(() => {
    jest.resetAllMocks();
    reflector = jest.spyOn(Reflector.prototype, 'getAllAndOverride');
    mockPrisma.companyUser.findFirst
      .mockResolvedValueOnce({ id: activeUser.id })
      .mockResolvedValueOnce({ role: { name: 'EMPLOYEE' } });
  });
  afterEach(() => reflector.mockRestore());

  it('ADMIN activo puede editar sin permiso delegado', async () => {
    const user = { ...activeUser, role: { ...activeUser.role, name: 'ADMIN' } };
    expect(await guard.canActivate(context('', user))).toBe(true);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });

  it.each(['update.admin.users', 'admin.changeStatus'])(
    'SUBADMIN con permiso %s y objetivo no ADMIN puede operar', async (key) => {
      reflector.mockReturnValue(key);
      expect(await guard.canActivate(context(key))).toBe(true);
      expect(mockPrisma.companyUser.findFirst).toHaveBeenCalledWith({
        where: expect.objectContaining({
          id: activeUser.id, companyId: 'company-a', isActive: true,
          role: { is: expect.objectContaining({
            id: 'role-a', isActive: true,
            OR: [{ companyId: 'company-a' }, { companyId: null }],
            permissions: { some: { permission: {
              key, OR: [{ companyId: 'company-a' }, { companyId: null }],
            } } },
          }) },
        }), select: { id: true },
      });
    },
  );

  it('permite consultar el listado con view_users_admin sin buscar usuario objetivo', async () => {
    reflector.mockReturnValue('view_users_admin');
    expect(await guard.canActivate(context('view_users_admin'))).toBe(true);
    expect(mockPrisma.companyUser.findFirst).toHaveBeenCalledTimes(1);
  });

  it('no permite editar sin permiso, aunque tenga sesion', async () => {
    reflector.mockReturnValue('update.admin.users');
    mockPrisma.companyUser.findFirst.mockReset().mockResolvedValueOnce(null);
    await expect(guard.canActivate(context('update.admin.users'))).rejects.toThrow(ForbiddenException);
  });

  it('no permite usar permisos que no sean de gestion de usuarios', async () => {
    reflector.mockReturnValue('create.admin.users');
    await expect(guard.canActivate(context('create.admin.users'))).rejects.toThrow(ForbiddenException);
  });

  it('no permite administrar una cuenta ADMIN con permiso delegado', async () => {
    reflector.mockReturnValue('admin.changeStatus');
    mockPrisma.companyUser.findFirst.mockReset()
      .mockResolvedValueOnce({ id: activeUser.id })
      .mockResolvedValueOnce({ role: { name: 'ADMIN' } });
    await expect(guard.canActivate(context('admin.changeStatus'))).rejects.toThrow(ForbiddenException);
  });

  it('no permite consultar cuentas fuera de su empresa', async () => {
    reflector.mockReturnValue('update.admin.users');
    mockPrisma.companyUser.findFirst.mockReset()
      .mockResolvedValueOnce({ id: activeUser.id })
      .mockResolvedValueOnce(null);
    await expect(guard.canActivate(context('update.admin.users'))).rejects.toThrow(NotFoundException);
    expect(mockPrisma.companyUser.findFirst).toHaveBeenLastCalledWith({
      where: { id: 'user-a', companyId: 'company-a' },
      select: { role: { select: { name: true } } },
    });
  });

  it('rechaza usuarios y roles inactivos o de otra empresa', async () => {
    reflector.mockReturnValue('update.admin.users');
    const invalid = [
      { ...activeUser, isActive: false },
      { ...activeUser, role: { ...activeUser.role, isActive: false } },
      { ...activeUser, role: { ...activeUser.role, companyId: 'company-b' } },
    ];
    for (const user of invalid) {
      await expect(guard.canActivate(context('update.admin.users', user))).rejects.toThrow(ForbiddenException);
    }
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });
});
