const mockPrisma = { companyUser: { findFirst: jest.fn() } };
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));

import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CompanyTerminalPermissionGuard } from './company-terminal-permission.guard';

const actor = {
  id: 'user-a', companyId: 'company-a', isActive: true,
  role: { id: 'role-a', name: 'SUBADMIN', companyId: 'company-a', isActive: true },
};
const context = (user: unknown) => ({
  switchToHttp: () => ({ getRequest: () => ({ user }) }),
  getHandler: () => ({}),
  getClass: () => ({}),
}) as unknown as ExecutionContext;
const reflector = { getAllAndOverride: jest.fn() };
const guard = new CompanyTerminalPermissionGuard(reflector as unknown as Reflector);

describe('Terminales Bus — ADMIN y permisos delegados', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    reflector.getAllAndOverride.mockReturnValue('create_terminals');
  });

  it('autoriza ADMIN activo sin permiso delegado', async () => {
    await expect(guard.canActivate(context({ ...actor, role: { ...actor.role, name: 'ADMIN' } })))
      .resolves.toBe(true);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });

  it.each(['create_terminals', 'update_terminals', 'delete_terminals'])(
    'autoriza empleado con permiso vigente %s de su empresa', async (key) => {
      reflector.getAllAndOverride.mockReturnValue(key);
      mockPrisma.companyUser.findFirst.mockResolvedValue({ id: actor.id });
      await expect(guard.canActivate(context(actor))).resolves.toBe(true);
      expect(mockPrisma.companyUser.findFirst).toHaveBeenCalledWith({
        where: expect.objectContaining({
          id: actor.id, companyId: actor.companyId, isActive: true,
          company: { status: 'ACTIVE' },
          role: { is: expect.objectContaining({
            id: actor.role.id,
            permissions: { some: { permission: {
              key, OR: [{ companyId: actor.companyId }, { companyId: null }],
            } } },
          }) },
        }),
        select: { id: true },
      });
    },
  );

  it('niega al empleado sin permiso vigente', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(context(actor))).rejects.toThrow(ForbiddenException);
  });

  it.each([undefined, '', 'view_terminals', 'update_company'])(
    'niega metadata ausente o no destinada a mutaciones', async (key) => {
      reflector.getAllAndOverride.mockReturnValue(key);
      await expect(guard.canActivate(context(actor))).rejects.toThrow(ForbiddenException);
      expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
    },
  );

  it.each([
    null,
    { ...actor, isActive: false },
    { ...actor, role: null },
    { ...actor, role: { ...actor.role, isActive: false } },
    { ...actor, role: { ...actor.role, companyId: 'company-b' } },
  ])('niega usuarios sin contexto activo o con rol ajeno', async (user) => {
    await expect(guard.canActivate(context(user))).rejects.toThrow(ForbiddenException);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });
});
