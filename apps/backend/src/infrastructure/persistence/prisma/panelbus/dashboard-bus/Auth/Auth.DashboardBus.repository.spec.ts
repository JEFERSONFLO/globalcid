const mockPrisma = {
  companyUser: { findUnique: jest.fn() },
  companyUserSession: { updateMany: jest.fn(), create: jest.fn(), findUnique: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('bcryptjs', () => ({ compare: jest.fn() }));

import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaAuthDashboardBusRepository } from './Auth.DashboardBus.repository';

const repository = new PrismaAuthDashboardBusRepository({} as JwtService);
const active = {
  id: 'user-a', email: 'user@example.com', password: 'hash', isActive: true,
  role: { name: 'EMPLOYEE', isActive: true, companyId: 'company-a' },
  company: { id: 'company-a', status: 'ACTIVE', type: 'EMPRESA' },
};

describe('Bus — login y sesiones frente a desactivaciones', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockPrisma.companyUser.findUnique.mockResolvedValue(active);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
  });

  it.each([
    { ...active, isActive: false },
    { ...active, role: { ...active.role, isActive: false } },
    { ...active, role: null },
    { ...active, role: { ...active.role, companyId: 'company-b' } },
  ])('rechaza login con cuenta o rol desactivados o ajenos, sin crear sesion', async (account) => {
    mockPrisma.companyUser.findUnique.mockResolvedValue(account);
    await expect(repository.login({ email: account.email, password: 'password', remember_session: false }))
      .rejects.toThrow(ForbiddenException);
    expect(mockPrisma.companyUserSession.create).not.toHaveBeenCalled();
    expect(mockPrisma.companyUserSession.updateMany).not.toHaveBeenCalled();
  });

  it.each(['SUSPENDED', 'PENDING'])('rechaza login si la empresa esta %s', async (status) => {
    mockPrisma.companyUser.findUnique.mockResolvedValue({
      ...active, company: { ...active.company, status },
    });
    await expect(repository.login({ email: active.email, password: 'password', remember_session: false }))
      .rejects.toThrow(ForbiddenException);
    expect(mockPrisma.companyUserSession.create).not.toHaveBeenCalled();
  });

  it('permite login si usuario y rol están activos', async () => {
    mockPrisma.companyUserSession.create.mockResolvedValue({ id: 'session-1' });
    const response = await repository.login({ email: active.email, password: 'password', remember_session: false });
    expect(response.access_token).toBeTruthy();
    expect(mockPrisma.companyUserSession.create).toHaveBeenCalledTimes(1);
  });

  it('rechaza check-session cuando la cuenta o el rol están inactivos', async () => {
    mockPrisma.companyUserSession.findUnique.mockResolvedValue({
      id: 's1', isActive: true, expiresAt: new Date(Date.now() + 60000),
      companyUser: { companyId: 'company-a', isActive: true,
        company: { status: 'ACTIVE' }, role: { companyId: 'company-a', isActive: false } },
    });
    await expect(repository.validateAdminToken('opaque-token'))
      .rejects.toThrow(UnauthorizedException);
  });
});
