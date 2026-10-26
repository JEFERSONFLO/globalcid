import { closeTestDatabase, assertTestDatabase, makeBusFixture, prisma, hashOpaqueSession } from './helpers/fixture';

describe('Bus session — PostgreSQL persistence', () => {
  beforeAll(assertTestDatabase);
  afterAll(closeTestDatabase);

  it('stores only SHA-256 and supports active, expired and revoked states', async () => {
    const fixture = await makeBusFixture();
    try {
      expect(fixture.digest).toBe(hashOpaqueSession(fixture.token));
      expect(fixture.token).not.toBe(fixture.digest);
      const saved = await prisma.companyUserSession.findUniqueOrThrow({ where: { id: fixture.sessionId } });
      expect(saved.token).toBe(fixture.digest);
      expect(saved.token).not.toBe(fixture.token);
      expect(await prisma.companyUserSession.findFirst({ where: { token: hashOpaqueSession(fixture.token), isActive: true, expiresAt: { gt: new Date() } } })).not.toBeNull();
      await prisma.companyUserSession.update({ where: { id: fixture.sessionId }, data: { expiresAt: new Date(Date.now() - 60000) } });
      expect(await prisma.companyUserSession.findFirst({ where: { token: hashOpaqueSession(fixture.token), isActive: true, expiresAt: { gt: new Date() } } })).toBeNull();
      await prisma.companyUserSession.update({ where: { id: fixture.sessionId }, data: { expiresAt: new Date(Date.now() + 60000), isActive: false } });
      expect(await prisma.companyUserSession.findFirst({ where: { token: hashOpaqueSession(fixture.token), isActive: true, expiresAt: { gt: new Date() } } })).toBeNull();
    } finally { await fixture.cleanup(); }
  });
});
