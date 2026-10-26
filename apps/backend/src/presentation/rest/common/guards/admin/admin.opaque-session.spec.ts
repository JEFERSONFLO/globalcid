import { UnauthorizedException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';
import { AdminJwtGuard } from './admin.guard';
import { ADMIN_SESSION_COOKIE } from 'src/config/auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';
import { hashOpaqueSession } from 'src/utils/auth/opaque-session';

jest.mock('src/lib/prisma', () => ({ prisma: { staffSession: { findFirst: jest.fn(), update: jest.fn() } } }));

const raw = 'admin-test-opaque-token';
const session = () => ({
  id: 'session-a', is_active: true, expires_at: new Date(Date.now() + 60_000),
  account: { id: 'staff-1', status: 'Active', staffUser: { staffRole: {
    id: 'role-1', name: 'Administrador', isActive: true,
    permissions: [{ staffPermission: { key: 'view_users' } }],
  } } },
});
function requestContext(cookies: Record<string, string> = {}) {
  const req: { cookies: Record<string, string>; user?: unknown } = { cookies };
  return { req, ctx: { switchToHttp: () => ({ getRequest: () => req }) } as any };
}

describe('guard Admin: sesion opaca', () => {
  const db = prisma.staffSession as unknown as { findFirst: jest.Mock; update: jest.Mock };
  const guard = new AdminJwtGuard({} as any);
  beforeEach(() => jest.clearAllMocks());

  it('acepta solo cookie Admin y consulta el hash en Prisma', async () => {
    db.findFirst.mockResolvedValue(session());
    const { ctx, req } = requestContext({ [ADMIN_SESSION_COOKIE]: raw });
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(db.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { session_token: hashOpaqueSession(raw), is_active: true },
    }));
    expect(req.user).toEqual(expect.objectContaining({ id: 'staff-1', sessionId: 'session-a' }));
  });

  it('rechaza la cookie del Bus sin consultar la BD', async () => {
    const { ctx } = requestContext({ [BUS_SESSION_COOKIE]: raw });
    await expect(guard.canActivate(ctx)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(db.findFirst).not.toHaveBeenCalled();
  });

  it('rechaza tokens inexistentes o revocados', async () => {
    db.findFirst.mockResolvedValue(null);
    await expect(guard.canActivate(requestContext({ [ADMIN_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('invalida sesiones expiradas', async () => {
    db.findFirst.mockResolvedValue({ ...session(), expires_at: new Date(Date.now() - 60_000) });
    await expect(guard.canActivate(requestContext({ [ADMIN_SESSION_COOKIE]: raw }).ctx))
      .rejects.toBeInstanceOf(UnauthorizedException);
    expect(db.update).toHaveBeenCalledWith({ where: { id: 'session-a' }, data: { is_active: false } });
  });
});
