import { closeTestDatabase, assertTestDatabase, makeAdminFixture, makeBusFixture, prisma, hashOpaqueSession } from './helpers/fixture';

describe('Admin / Bus sessions — database isolation', () => {
  beforeAll(assertTestDatabase);
  afterAll(closeTestDatabase);

  it('never resolves a token from one panel in the other panel session table', async () => {
    const admin = await makeAdminFixture();
    let bus: Awaited<ReturnType<typeof makeBusFixture>> | undefined;
    try {
      bus = await makeBusFixture();
      expect(await prisma.staffSession.findUnique({ where: { session_token: hashOpaqueSession(bus.token) } })).toBeNull();
      expect(await prisma.companyUserSession.findUnique({ where: { token: hashOpaqueSession(admin.token) } })).toBeNull();
      expect(await prisma.staffSession.findUnique({ where: { session_token: hashOpaqueSession(admin.token) } })).not.toBeNull();
      expect(await prisma.companyUserSession.findUnique({ where: { token: hashOpaqueSession(bus.token) } })).not.toBeNull();
    } finally {
      if (bus) await bus.cleanup();
      await admin.cleanup();
    }
  });
});
