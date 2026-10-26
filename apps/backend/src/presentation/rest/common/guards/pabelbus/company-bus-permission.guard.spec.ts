const mockPrisma = { companyUser: { findFirst: jest.fn() } };
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));

import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CompanyBusPermissionGuard } from './company-bus-permission.guard';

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
const guard = new CompanyBusPermissionGuard(reflector as unknown as Reflector);

describe('Buses Bus — ADMIN y permisos delegados', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    reflector.getAllAndOverride.mockReturnValue('create_buses');
  });

  it('permite ADMIN activo de su propia empresa sin permiso delegado', async () => {
    await expect(guard.canActivate(context({ ...actor, role: { ...actor.role, name: 'ADMIN' } })))
      .resolves.toBe(true);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });

  it.each(['view_buses', 'create_buses', 'update_buses', 'change_status_buses', 'manage_bus_services'])(
    'permite a empleado con %s vigente y del alcance correcto', async (key) => {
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

  it('niega empleado sin el permiso', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(context(actor))).rejects.toThrow(ForbiddenException);
  });

  it.each([undefined, '', 'update_company', 'delete_terminals'])(
    'niega claves sin metadata o de otro modulo', async (key) => {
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
  ])('niega actor inactivo o rol ajeno', async (user) => {
    await expect(guard.canActivate(context(user))).rejects.toThrow(ForbiddenException);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });
});
