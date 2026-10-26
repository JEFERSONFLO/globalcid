import { closeTestDatabase, assertTestDatabase, makeAdminFixture, prisma, hashOpaqueSession } from './helpers/fixture';

describe('Admin session — PostgreSQL persistence', () => {
  beforeAll(assertTestDatabase);
  afterAll(closeTestDatabase);

  it('stores only SHA-256 and supports active, expired and revoked states', async () => {
    const fixture = await makeAdminFixture();
    try {
      expect(fixture.digest).toBe(hashOpaqueSession(fixture.token));
      expect(fixture.token).not.toBe(fixture.digest);
      const saved = await prisma.staffSession.findUniqueOrThrow({ where: { id: fixture.sessionId } });
      expect(saved.session_token).toBe(fixture.digest);
      expect(saved.session_token).not.toBe(fixture.token);
      expect(await prisma.staffSession.findFirst({ where: { session_token: hashOpaqueSession(fixture.token), is_active: true, expires_at: { gt: new Date() } } })).not.toBeNull();
      await prisma.staffSession.update({ where: { id: fixture.sessionId }, data: { expires_at: new Date(Date.now() - 60000) } });
      expect(await prisma.staffSession.findFirst({ where: { session_token: hashOpaqueSession(fixture.token), is_active: true, expires_at: { gt: new Date() } } })).toBeNull();
      await prisma.staffSession.update({ where: { id: fixture.sessionId }, data: { expires_at: new Date(Date.now() + 60000), is_active: false } });
      expect(await prisma.staffSession.findFirst({ where: { session_token: hashOpaqueSession(fixture.token), is_active: true, expires_at: { gt: new Date() } } })).toBeNull();
    } finally { await fixture.cleanup(); }
  });
});
