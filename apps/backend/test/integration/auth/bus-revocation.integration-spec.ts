import { randomUUID } from 'node:crypto';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaPanelBusAccessRepository } from 'src/infrastructure/persistence/prisma/panelbus/access/prisma.panel-bus.access.repository';
import { PrismaUserManagementRepository } from 'src/infrastructure/persistence/prisma/panelbus/company-tenant/users/user.management.repository';
import { PrismaAuthDashboardBusRepository } from 'src/infrastructure/persistence/prisma/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository';
import { prisma as appPrisma } from 'src/lib/prisma';
import { assertTestDatabase, closeTestDatabase, makeBusFixture, prisma } from './helpers/fixture';

async function makeAdmin(companyId: string) {
  const role = await prisma.companyRole.create({ data: { companyId, name: 'ADMIN' } });
  const user = await prisma.companyUser.create({
    data: { companyId, roleId: role.id, email: `admin-${randomUUID()}@example.invalid`, password: 'test-only' },
  });
  return {
    userId: user.id,
    cleanup: async () => {
      await prisma.companyUser.delete({ where: { id: user.id } });
      await prisma.companyRole.delete({ where: { id: role.id } });
    },
  };
}

const auth = new PrismaAuthDashboardBusRepository(new JwtService());

describe('Bus — revocacion real de sesiones (PostgreSQL)', () => {
  beforeAll(assertTestDatabase);
  afterAll(async () => {
    try { await closeTestDatabase(); }
    finally { await appPrisma.$disconnect(); }
  });

  it('desactivar usuario revoca todas sus sesiones y niega login; reactivarlo no restaura sesiones', async () => {
    const fixture = await makeBusFixture();
    const admin = await makeAdmin(fixture.companyId);
    const extra = await prisma.companyUserSession.create({
      data: { companyUserId: fixture.userId, token: `extra-${randomUUID()}`,
        expiresAt: new Date(Date.now() + 60000) },
    });
    try {
      const repo = new PrismaUserManagementRepository();
      await repo.DisableEnable(admin.userId, fixture.userId);
      const sessions = await prisma.companyUserSession.findMany({ where: { companyUserId: fixture.userId } });
      expect(sessions).toHaveLength(2);
      expect(sessions.every((s) => s.isActive === false)).toBe(true);
      await expect(auth.validateAdminToken(fixture.token)).rejects.toThrow(UnauthorizedException);
      const user = await prisma.companyUser.findUniqueOrThrow({ where: { id: fixture.userId } });
      await expect(auth.login({ email: user.email, password: 'anything', remember_session: false }))
        .rejects.toThrow(ForbiddenException);
      await repo.DisableEnable(admin.userId, fixture.userId);
      const after = await prisma.companyUserSession.findMany({ where: { companyUserId: fixture.userId } });
      expect(after.every((s) => s.isActive === false)).toBe(true);
    } finally {
      await prisma.companyUserSession.deleteMany({ where: { id: extra.id } });
      await admin.cleanup();
      await fixture.cleanup();
    }
  });

  it('desactivar rol revoca todas las sesiones de sus miembros sin tocar otro rol o empresa', async () => {
    const fixture = await makeBusFixture();
    const foreign = await makeBusFixture();
    const admin = await makeAdmin(fixture.companyId);
    const target = await prisma.companyUser.findUniqueOrThrow({ where: { id: fixture.userId } });
    const member = await prisma.companyUser.create({
      data: { companyId: fixture.companyId, roleId: target.roleId!,
        email: `member-${randomUUID()}@example.invalid`, password: 'test-only' },
    });
    const memberSession = await prisma.companyUserSession.create({
      data: { companyUserId: member.id, token: `extra-${randomUUID()}`,
        expiresAt: new Date(Date.now() + 60000) },
    });
    try {
      await new PrismaPanelBusAccessRepository().roleToggleStatus(admin.userId, target.roleId!);
      const sessions = await prisma.companyUserSession.findMany({
        where: { companyUserId: { in: [fixture.userId, member.id] } },
      });
      expect(sessions).toHaveLength(2);
      expect(sessions.every((s) => s.isActive === false)).toBe(true);
      const foreignSession = await prisma.companyUserSession.findUniqueOrThrow({
        where: { id: foreign.sessionId },
      });
      expect(foreignSession.isActive).toBe(true);
      await expect(auth.login({ email: target.email, password: 'anything', remember_session: false }))
        .rejects.toThrow(ForbiddenException);
    } finally {
      await prisma.companyUserSession.deleteMany({ where: { id: memberSession.id } });
      await prisma.companyUser.delete({ where: { id: member.id } });
      await admin.cleanup();
      await fixture.cleanup();
      await foreign.cleanup();
    }
  });
});
