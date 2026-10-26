import { randomUUID } from 'node:crypto';
import { PrismaClient } from 'generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { generateOpaqueSession, hashOpaqueSession } from 'src/utils/auth/opaque-session';

// Never import src/lib/prisma here: it creates a client before testing DB checks.
export const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required for integration tests');
const parsed = new URL(databaseUrl);
if (parsed.protocol !== 'postgresql:' && parsed.protocol !== 'postgres:') throw new Error('PostgreSQL required');
if (parsed.pathname !== '/globalcid_test') throw new Error('REFUSED: tests require globalcid_test');

// The adapter uses an explicit pool, owned and closed by this test fixture.
const pool = new Pool({ connectionString: databaseUrl, max: 2 });
export const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

export async function closeTestDatabase() {
  try {
    await prisma.$disconnect();
  } finally {
    await pool.end();
  }
}

export async function assertTestDatabase() {
  const result = await prisma.$queryRaw<Array<{ name: string }>>`SELECT current_database() AS name`;
  if (result[0]?.name !== 'globalcid_test') {
    throw new Error(`REFUSED: connected to ${result[0]?.name ?? 'unknown'}, not globalcid_test`);
  }
}

export async function makeAdminFixture() {
  await assertTestDatabase();
  const account = await prisma.staffAccount.create({
    data: { email: `integration-${randomUUID()}@example.invalid` },
  });
  const session = generateOpaqueSession();
  const row = await prisma.staffSession.create({
    data: { account_id: account.id, session_token: session.digest, expires_at: new Date(Date.now() + 3600000) },
  });
  return {
    accountId: account.id, sessionId: row.id, ...session,
    cleanup: async () => {
      await assertTestDatabase();
      await prisma.staffSession.deleteMany({ where: { id: row.id, account_id: account.id } });
      await prisma.staffAccount.delete({ where: { id: account.id } });
    },
  };
}

export async function makeBusFixture() {
  await assertTestDatabase();
  const tag = randomUUID();
  const company = await prisma.companyTenant.create({ data: { name: `integration-${tag}`, status: 'ACTIVE' } });
  const role = await prisma.companyRole.create({
    data: { companyId: company.id, name: 'EMPLOYEE', isActive: true },
  });
  const user = await prisma.companyUser.create({
    data: { companyId: company.id, roleId: role.id,
      email: `integration-${tag}@example.invalid`, password: 'not-a-real-login' },
  });
  const session = generateOpaqueSession();
  const row = await prisma.companyUserSession.create({
    data: { companyUserId: user.id, token: session.digest, expiresAt: new Date(Date.now() + 3600000) },
  });
  return {
    companyId: company.id, userId: user.id, sessionId: row.id, ...session,
    cleanup: async () => {
      await assertTestDatabase();
      await prisma.companyUserSession.deleteMany({ where: { id: row.id, companyUserId: user.id } });
      await prisma.companyUser.delete({ where: { id: user.id } });
      await prisma.companyRole.delete({ where: { id: role.id } });
      await prisma.companyTenant.delete({ where: { id: company.id } });
    },
  };
}

export { hashOpaqueSession };
