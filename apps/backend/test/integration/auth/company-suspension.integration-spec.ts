import { randomUUID } from 'node:crypto';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaAdminRepository } from 'src/infrastructure/persistence/prisma/admin/admin/admin.repository';
import { PrismaAuthDashboardBusRepository } from 'src/infrastructure/persistence/prisma/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository';
import { prisma as appPrisma } from 'src/lib/prisma';
import { assertTestDatabase, closeTestDatabase, makeAdminFixture, makeBusFixture, prisma } from './helpers/fixture';

const auth = new PrismaAuthDashboardBusRepository(new JwtService());
const adminRepo = new PrismaAdminRepository({} as ConstructorParameters<typeof PrismaAdminRepository>[0]);

describe('Suspension empresa — sesiones Bus en PostgreSQL', () => {
  beforeAll(assertTestDatabase);
  afterAll(async () => {
    try { await closeTestDatabase(); }
    finally { await appPrisma.$disconnect(); }
  });

  it('suspende empresa, revoca todas sus sesiones y niega login sin afectar a otra empresa', async () => {
    const admin = await makeAdminFixture();
    const tenant = await makeBusFixture();
    const other = await makeBusFixture();
    const anotherSession = await prisma.companyUserSession.create({
      data: { companyUserId: tenant.userId, token: `extra-${randomUUID()}`,
        expiresAt: new Date(Date.now() + 60_000) },
    });
    try {
      await assertTestDatabase();
      const result = await adminRepo.toggleCompanyStatus(admin.accountId, tenant.companyId);
      expect(result.company.status).toBe('SUSPENDED');
      const all = await prisma.companyUserSession.findMany({ where: { companyUserId: tenant.userId } });
      expect(all).toHaveLength(2);
      expect(all.every(s => s.isActive === false)).toBe(true);
      expect((await prisma.companyUserSession.findUniqueOrThrow({ where: { id: other.sessionId } })).isActive).toBe(true);

      await expect(auth.validateAdminToken(tenant.token)).rejects.toThrow(UnauthorizedException);
      const user = await prisma.companyUser.findUniqueOrThrow({ where: { id: tenant.userId } });
      await expect(auth.login({ email: user.email, password: 'invalid', remember_session: false }))
        .rejects.toThrow(ForbiddenException);

      const reactivated = await adminRepo.toggleCompanyStatus(admin.accountId, tenant.companyId);
      expect(reactivated.company.status).toBe('ACTIVE');
      await expect(auth.validateAdminToken(tenant.token)).rejects.toThrow(UnauthorizedException);
    } finally {
      await assertTestDatabase();
      await prisma.companyUserSession.deleteMany({ where: { id: anotherSession.id } });
      await tenant.cleanup();
      await other.cleanup();
      await admin.cleanup();
    }
  });
});
