import { UnauthorizedException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';
import { AdmincompanyTenantJwtGuard } from './admin.companytenant.guard';
import { ADMIN_SESSION_COOKIE } from 'src/config/auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';
import { hashOpaqueSession } from 'src/utils/auth/opaque-session';

jest.mock('src/lib/prisma', () => ({ prisma: { companyUserSession: { findFirst: jest.fn(), update: jest.fn() } } }));
const raw = 'bus-test-opaque-token';
function requestContext(cookies: Record<string, string> = {}) {
  const req: { cookies: Record<string, string>; user?: unknown } = { cookies };
  return { req, ctx: { switchToHttp: () => ({ getRequest: () => req }) } as any };
}

describe('guard Bus: sesion opaca', () => {
  const db = prisma.companyUserSession as unknown as { findFirst: jest.Mock; update: jest.Mock };
  const guard = new AdmincompanyTenantJwtGuard();
  beforeEach(() => jest.clearAllMocks());

  it('acepta cookie Bus y consulta exclusivamente el hash', async () => {
    db.findFirst.mockResolvedValue({ id: 'session-b', expiresAt: new Date(Date.now() + 60_000),
      companyUser: { id: 'company-user-1', companyId: 'company-a', isActive: true,
        company: { status: 'ACTIVE' }, role: { name: 'ADMIN', companyId: 'company-a', isActive: true } } });
    const { ctx, req } = requestContext({ [BUS_SESSION_COOKIE]: raw });
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(db.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { token: hashOpaqueSession(raw), isActive: true },
      select: expect.objectContaining({
        companyUser: { select: expect.objectContaining({ companyId: true, isActive: true, role: true }) },
      }),
    }));
    expect(req.user).toEqual(expect.objectContaining({ id: 'company-user-1' }));
  });

  it('no acepta una cookie Admin', async () => {
    await expect(guard.canActivate(requestContext({ [ADMIN_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
    expect(db.findFirst).not.toHaveBeenCalled();
  });

  it('rechaza sesiones inexistentes o revocadas', async () => {
    db.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(requestContext({ [BUS_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('revoca sesiones expiradas', async () => {
    db.findFirst.mockResolvedValue({ id: 'session-b', expiresAt: new Date(Date.now() - 60_000),
      companyUser: { id: 'company-user-1' } });
    await expect(guard.canActivate(requestContext({ [BUS_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
    expect(db.update).toHaveBeenCalledWith({ where: { id: 'session-b' }, data: { isActive: false } });
  });
  it('niega una cookie antigua si la empresa esta suspendida', async () => {
    db.findFirst.mockResolvedValue({
      id: 'session-b', expiresAt: new Date(Date.now() + 60_000),
      companyUser: { id: 'company-user-1', companyId: 'company-a', isActive: true,
        company: { status: 'SUSPENDED' }, role: { name: 'EMPLOYEE', isActive: true, companyId: 'company-a' } },
    });
    await expect(guard.canActivate(requestContext({ [BUS_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it.each([
    { isActive: false, role: { name: 'EMPLOYEE', isActive: true, companyId: 'company-a' } },
    { isActive: true, role: { name: 'EMPLOYEE', isActive: false, companyId: 'company-a' } },
    { isActive: true, role: { name: 'EMPLOYEE', isActive: true, companyId: 'company-b' } },
  ])('deniega una cookie antigua si la cuenta o el rol estan desactivados o son ajenos', async (user) => {
    db.findFirst.mockResolvedValue({
      id: 'session-b', expiresAt: new Date(Date.now() + 60_000),
      companyUser: { id: 'company-user-1', companyId: 'company-a', company: { status: 'ACTIVE' }, ...user },
    });
    await expect(guard.canActivate(requestContext({ [BUS_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

});
