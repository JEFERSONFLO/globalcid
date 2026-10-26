const mockPrisma = { companyUser: { findFirst: jest.fn() } };
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));

import { ForbiddenException } from '@nestjs/common';
import { CompanyEditGuard } from './company-edit.guard';

const active = {
  id: 'u-a', companyId: 'company-a', isActive: true,
  role: { id: 'r-a', name: 'SUBADMIN', companyId: 'company-a', isActive: true },
};
const makeContext = (user: unknown) => ({
  switchToHttp: () => ({ getRequest: () => ({ user }) }),
}) as any;

describe('CompanyEditGuard — datos y logo de empresa', () => {
  const guard = new CompanyEditGuard();
  beforeEach(() => jest.resetAllMocks());

  it('permite ADMIN activo de su empresa', async () => {
    await expect(guard.canActivate(makeContext({
      ...active, role: { ...active.role, name: 'ADMIN' },
    }))).resolves.toBe(true);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });

  it('permite empleado con update_company vigente y de su empresa', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue({ id: active.id });
    await expect(guard.canActivate(makeContext(active))).resolves.toBe(true);
    expect(mockPrisma.companyUser.findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({
        id: active.id, companyId: active.companyId, isActive: true,
        company: { status: 'ACTIVE' },
        role: { is: expect.objectContaining({
          id: 'r-a', permissions: { some: {
            permission: { key: 'update_company', OR: [{ companyId: 'company-a' }, { companyId: null }] },
          } },
        }) },
      }),
      select: { id: true },
    });
  });

  it('niega a empleado sin permiso', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(makeContext(active)))
      .rejects.toThrow(ForbiddenException);
  });

  it.each([
    null,
    { ...active, isActive: false },
    { ...active, role: { ...active.role, isActive: false } },
    { ...active, role: { ...active.role, companyId: 'otra-empresa' } },
  ])('niega sin contexto, cuenta o rol valido', async (user) => {
    await expect(guard.canActivate(makeContext(user)))
      .rejects.toThrow(ForbiddenException);
    expect(mockPrisma.companyUser.findFirst).not.toHaveBeenCalled();
  });
});
