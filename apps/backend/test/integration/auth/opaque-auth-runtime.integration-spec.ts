import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { PrismaLoginAdminRepository } from 'src/infrastructure/persistence/prisma/admin/auth/login-admin.repository';
import { PrismaAuthDashboardBusRepository } from 'src/infrastructure/persistence/prisma/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository';
import { ADMIN_SESSION_COOKIE } from 'src/config/auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';
import { prisma as appPrisma } from 'src/lib/prisma';
import { closeTestDatabase, assertTestDatabase, makeAdminFixture, makeBusFixture, prisma } from './helpers/fixture';

function requestContext(cookies: Record<string, string>) {
  const req: { cookies: Record<string, string>; user?: unknown } = { cookies };
  return {
    req,
    context: { switchToHttp: () => ({ getRequest: () => req }) } as unknown as ExecutionContext,
  };
}

describe('Opaque sessions — real repositories and guards with PostgreSQL', () => {
  beforeAll(assertTestDatabase);
  afterAll(async () => {
    try {
      await closeTestDatabase();
    } finally {
      // Guards and repositories use the application's Prisma singleton,
      // which is different from the fixture's test Prisma client.
      await appPrisma.$disconnect();
    }
  });

  it('Admin: validates active role and logout through the actual repository and guard', async () => {
    const fixture = await makeAdminFixture();
    const suffix = fixture.accountId;
    let roleId: string | undefined;
    let staffUserId: string | undefined;
    try {
      await assertTestDatabase();
      const role = await prisma.staffRole.create({ data: { name: `integration-role-${suffix}` } });
      roleId = role.id;
      const staff = await prisma.staffUser.create({ data: { firstName: 'Integration', lastName: 'Test', staffRoleId: role.id } });
      staffUserId = staff.id;
      await prisma.staffAccount.update({ where: { id: fixture.accountId }, data: { staffUserId: staff.id } });

      const repository = new PrismaLoginAdminRepository(new JwtService(), {} as ConstructorParameters<typeof PrismaLoginAdminRepository>[1]);
      const guard = new AdminJwtGuard(new JwtService());
      expect(await repository.validateAdminToken(fixture.token)).toBeDefined();
      const admin = requestContext({ [ADMIN_SESSION_COOKIE]: fixture.token });
      expect(await guard.canActivate(admin.context)).toBe(true);
      expect(admin.req.user).toMatchObject({ id: fixture.accountId, sessionId: fixture.sessionId });

      const foreign = requestContext({ [BUS_SESSION_COOKIE]: fixture.token });
      await expect(guard.canActivate(foreign.context)).rejects.toBeInstanceOf(UnauthorizedException);

      await repository.logoutAdmin(fixture.token);
      await expect(repository.validateAdminToken(fixture.token)).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(guard.canActivate(requestContext({ [ADMIN_SESSION_COOKIE]: fixture.token }).context)).rejects.toBeInstanceOf(UnauthorizedException);
    } finally {
      await assertTestDatabase();
      await fixture.cleanup();
      if (staffUserId) await prisma.staffUser.delete({ where: { id: staffUserId } });
      if (roleId) await prisma.staffRole.delete({ where: { id: roleId } });
    }
  });

  it('Bus: validates live session, refuses Admin cookie, and revokes on logout', async () => {
    const fixture = await makeBusFixture();
    try {
      await assertTestDatabase();
      const repository = new PrismaAuthDashboardBusRepository(new JwtService());
      const guard = new AdmincompanyTenantJwtGuard();
      expect(await repository.validateAdminToken(fixture.token)).toBeDefined();
      const bus = requestContext({ [BUS_SESSION_COOKIE]: fixture.token });
      expect(await guard.canActivate(bus.context)).toBe(true);
      expect(bus.req.user).toMatchObject({ id: fixture.userId });
      await expect(guard.canActivate(requestContext({ [ADMIN_SESSION_COOKIE]: fixture.token }).context)).rejects.toBeInstanceOf(UnauthorizedException);
      await repository.logoutAdmin(fixture.token);
      await expect(repository.validateAdminToken(fixture.token)).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(guard.canActivate(requestContext({ [BUS_SESSION_COOKIE]: fixture.token }).context)).rejects.toBeInstanceOf(UnauthorizedException);
    } finally {
      await fixture.cleanup();
    }
  });
});
