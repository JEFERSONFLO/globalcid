import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { LoginAdminUseCase } from 'src/aplication/use-cases/admin/auth/login.admin.use-case';
import { AuthDashboardBusUseCase } from 'src/aplication/use-cases/panelbus/DashaboardBus/Auth/Auth.DashboardBus.use-case';
import { LoginAdminController } from 'src/presentation/rest/admin/auth/auth.admin.controller';
import { AuthDashboardBusController } from 'src/presentation/rest/panelbus/auth/auth.dashboard.bus.controller';
import { ADMIN_SESSION_COOKIE } from 'src/config/auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';
import { generateOpaqueSession } from 'src/utils/auth/opaque-session';
import { createCsrfMiddleware } from 'src/config/middlewares/csrf.middleware';
import { corsConfig } from 'src/config/cors/cors.config';

/**
 * HTTP contract tests: real Nest routes, Express cookie handling and Supertest.
 * Use cases are isolated doubles. These tests do NOT validate Prisma/PostgreSQL.
 */
const getCookie = (headers: string | string[] | undefined, name: string): string => {
  const values = typeof headers === 'string' ? [headers] : (headers ?? []);
  const entry = values.find((value) => value.startsWith(`${name}=`));
  if (!entry) throw new Error(`Missing cookie ${name}`);
  return entry.split(';')[0];
};

describe('Opaque sessions — HTTP contract (Admin / Bus)', () => {
  let app: INestApplication;
  const originalCsrfSecret = process.env.CSRF_SECRET;
  const csrfSecretForTests = 'integration-csrf-test-secret-at-least-32-characters';

  async function csrf(cookie: string, panel: 'admin' | 'bus'): Promise<string> {
    const result = await request(app.getHttpServer())
      .get('/security/csrf')
      .query({ panel })
      .set('Cookie', cookie)
      .expect(200);
    expect(result.headers['cache-control']).toBe('no-store');
    expect(result.body.token).toMatch(/^[0-9a-f]{64}$/);
    return result.body.token as string;
  }
  const adminSessions = new Set<string>();
  const busSessions = new Set<string>();

  const admin = {
    excute: jest.fn(async () => {
      const { token } = generateOpaqueSession();
      adminSessions.add(token);
      return { access_token: token };
    }),
    validateAdminToken: jest.fn(async (token: string) => {
      if (!adminSessions.has(token)) throw new Error('Invalid admin session');
      return true;
    }),
    logoutAdmin: jest.fn(async (token: string) => {
      adminSessions.delete(token);
    }),
  };
  const bus = {
    excute: jest.fn(async () => {
      const { token } = generateOpaqueSession();
      busSessions.add(token);
      return { access_token: token, type: 'COMPANY' };
    }),
    validateAdminToken: jest.fn(async (token: string) => {
      if (!busSessions.has(token)) throw new Error('Invalid bus session');
      return true;
    }),
    logoutAdmin: jest.fn(async (token: string) => {
      busSessions.delete(token);
    }),
  };

  beforeAll(async () => {
    process.env.CSRF_SECRET = csrfSecretForTests;
    const testingModule = await Test.createTestingModule({
      controllers: [LoginAdminController, AuthDashboardBusController],
      providers: [
        { provide: LoginAdminUseCase, useValue: admin },
        { provide: AuthDashboardBusUseCase, useValue: bus },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();
    app = testingModule.createNestApplication();
    app.enableCors(corsConfig);
    app.use(cookieParser());
    app.use(createCsrfMiddleware(async (panel, session) => panel === 'admin' ? adminSessions.has(session) : busSessions.has(session)));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    if (originalCsrfSecret === undefined) delete process.env.CSRF_SECRET;
    else process.env.CSRF_SECRET = originalCsrfSecret;
  });

  beforeEach(() => {
    adminSessions.clear();
    busSessions.clear();
    jest.clearAllMocks();
  });

  it('Admin: login, cookie HttpOnly, check-session y logout', async () => {
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.test', password: 'test', remember_session: false })
      .expect(201);
    const cookies = login.headers['set-cookie'] as unknown as string[];
    const cookie = getCookie(cookies, ADMIN_SESSION_COOKIE);
    expect(cookies.find((v) => v.startsWith(`${ADMIN_SESSION_COOKIE}=`))).toMatch(/HttpOnly/i);
    expect(cookie).not.toContain('.'); // opaque token, not JWT
    await request(app.getHttpServer()).get('/auth/check-session')
      .set('Cookie', cookie).expect(200).expect(({ body }) => expect(body.ok).toBe(true));
    const token = await csrf(cookie, 'admin');
    await request(app.getHttpServer()).post('/auth/logout')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:5173')
      .set('x-gc-csrf-panel', 'admin')
      .set('x-gc-csrf', token).expect(201)
      .expect(({ headers }) => expect(getCookie(headers['set-cookie'], ADMIN_SESSION_COOKIE)).toBe(`${ADMIN_SESSION_COOKIE}=`));
    await request(app.getHttpServer()).get('/auth/check-session')
      .set('Cookie', cookie).expect(401);
    expect(admin.logoutAdmin).toHaveBeenCalledTimes(1);
  });

  it('Bus: login, cookie HttpOnly, check-session y logout', async () => {
    const login = await request(app.getHttpServer())
      .post('/Auth-DashboardBus/admin')
      .send({ email: 'bus@example.test', password: 'test', remember_session: false })
      .expect(201);
    const cookies = login.headers['set-cookie'] as unknown as string[];
    const cookie = getCookie(cookies, BUS_SESSION_COOKIE);
    expect(cookies.find((v) => v.startsWith(`${BUS_SESSION_COOKIE}=`))).toMatch(/HttpOnly/i);
    expect(cookie).not.toContain('.');
    await request(app.getHttpServer()).get('/Auth-DashboardBus/check-session')
      .set('Cookie', cookie).expect(200).expect(({ body }) => expect(body.ok).toBe(true));
    const token = await csrf(cookie, 'bus');
    await request(app.getHttpServer()).post('/Auth-DashboardBus/logout/admin')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:5173')
      .set('x-gc-csrf-panel', 'bus')
      .set('x-gc-csrf', token).expect(201)
      .expect(({ headers }) => expect(getCookie(headers['set-cookie'], BUS_SESSION_COOKIE)).toBe(`${BUS_SESSION_COOKIE}=`));
    await request(app.getHttpServer()).get('/Auth-DashboardBus/check-session')
      .set('Cookie', cookie).expect(200).expect(({ body }) => expect(body.ok).toBe(false));
    expect(bus.logoutAdmin).toHaveBeenCalledTimes(1);
  });

  it('expone CORS en respuestas CSRF 401/403 y en preflight desde el origen permitido', async () => {
    await request(app.getHttpServer()).get('/security/csrf')
      .set('Origin', 'http://localhost:5173')
      .query({ panel: 'bus' }).expect(401)
      .expect('Access-Control-Allow-Origin', 'http://localhost:5173')
      .expect('Access-Control-Allow-Credentials', 'true');

    await request(app.getHttpServer()).options('/auth/logout')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')
      .expect(204)
      .expect('Access-Control-Allow-Origin', 'http://localhost:5173');

    const login = await request(app.getHttpServer()).post('/auth/login')
      .send({ email: 'admin@example.test', password: 'test' }).expect(201);
    const cookie = getCookie(login.headers['set-cookie'], ADMIN_SESSION_COOKIE);
    await request(app.getHttpServer()).post('/auth/logout')
      .set('Origin', 'http://localhost:5173')
      .set('Cookie', cookie).expect(403)
      .expect('Access-Control-Allow-Origin', 'http://localhost:5173');
  });

  it('permite login sin CSRF con cookie antigua, solo desde origen confiable', async () => {
    const trustedOrigin = 'http://localhost:5173';
    const adminLogin = await request(app.getHttpServer()).post('/auth/login')
      .set('Origin', trustedOrigin)
      .set('Cookie', `${ADMIN_SESSION_COOKIE}=expired-cookie`)
      .send({ email: 'admin@example.test', password: 'test' }).expect(201);
    expect(getCookie(adminLogin.headers['set-cookie'], ADMIN_SESSION_COOKIE))
      .not.toBe(`${ADMIN_SESSION_COOKIE}=expired-cookie`);

    const busLogin = await request(app.getHttpServer()).post('/Auth-DashboardBus/admin')
      .set('Origin', trustedOrigin)
      .set('Cookie', `${BUS_SESSION_COOKIE}=expired-cookie`)
      .send({ email: 'bus@example.test', password: 'test' }).expect(201);
    expect(getCookie(busLogin.headers['set-cookie'], BUS_SESSION_COOKIE))
      .not.toBe(`${BUS_SESSION_COOKIE}=expired-cookie`);

    await request(app.getHttpServer()).post('/auth/login')
      .set('Origin', 'https://untrusted.example')
      .set('Cookie', `${ADMIN_SESSION_COOKIE}=expired-cookie`)
      .send({ email: 'admin@example.test', password: 'test' }).expect(403)
      .expect(({ body }) => expect(body.code).toBe('CSRF_ORIGIN_INVALID'));

    await request(app.getHttpServer()).post('/Auth-DashboardBus/admin')
      .set('Origin', 'https://untrusted.example')
      .send({ email: 'bus@example.test', password: 'test' }).expect(403)
      .expect(({ body }) => expect(body.code).toBe('CSRF_ORIGIN_INVALID'));
  });

  it('No acepta cookies cruzadas y mantiene las sesiones independientes', async () => {
    const adminLogin = await request(app.getHttpServer()).post('/auth/login')
      .send({ email: 'admin@example.test', password: 'test' }).expect(201);
    const busLogin = await request(app.getHttpServer()).post('/Auth-DashboardBus/admin')
      .send({ email: 'bus@example.test', password: 'test' }).expect(201);
    const adminCookie = getCookie(adminLogin.headers['set-cookie'], ADMIN_SESSION_COOKIE);
    const busCookie = getCookie(busLogin.headers['set-cookie'], BUS_SESSION_COOKIE);

    await request(app.getHttpServer()).get('/auth/check-session')
      .set('Cookie', busCookie).expect(401);
    await request(app.getHttpServer()).get('/Auth-DashboardBus/check-session')
      .set('Cookie', adminCookie).expect(200)
      .expect(({ body }) => expect(body.ok).toBe(false));
    await request(app.getHttpServer()).get('/auth/check-session')
      .set('Cookie', `${adminCookie}; ${busCookie}`).expect(200);
    await request(app.getHttpServer()).get('/Auth-DashboardBus/check-session')
      .set('Cookie', `${adminCookie}; ${busCookie}`).expect(200)
      .expect(({ body }) => expect(body.ok).toBe(true));
  });

  it('rechaza POST sin CSRF cuando existe cookie Admin y no revoca la sesión', async () => {
    const login = await request(app.getHttpServer()).post('/auth/login')
      .send({ email: 'admin@example.test', password: 'test' }).expect(201);
    const cookie = getCookie(login.headers['set-cookie'], ADMIN_SESSION_COOKIE);
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Origin', 'http://localhost:5173')
      .set('Cookie', cookie)
      .expect(403)
      .expect(({ body }) => {
        expect(body.code).toBe('CSRF_INVALID');
      });
    expect(admin.logoutAdmin).not.toHaveBeenCalled();
    await request(app.getHttpServer()).get('/auth/check-session')
      .set('Cookie', cookie).expect(200);
  });

  it('rechaza CSRF inventado y token de panel equivocado en logout Bus', async () => {
    const login = await request(app.getHttpServer()).post('/Auth-DashboardBus/admin')
      .send({ email: 'bus@example.test', password: 'test' }).expect(201);
    const cookie = getCookie(login.headers['set-cookie'], BUS_SESSION_COOKIE);
    await request(app.getHttpServer()).post('/Auth-DashboardBus/logout/admin')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:5173')
      .set('x-gc-csrf-panel', 'bus')
      .set('x-gc-csrf', 'f'.repeat(64)).expect(403);
    const valid = await csrf(cookie, 'bus');
    await request(app.getHttpServer()).post('/Auth-DashboardBus/logout/admin')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:5173')
      .set('x-gc-csrf-panel', 'admin')
      .set('x-gc-csrf', valid).expect(403);
    expect(bus.logoutAdmin).not.toHaveBeenCalled();
  });

  it('no entrega token CSRF sin cookie ni para panel inválido', async () => {
    await request(app.getHttpServer()).get('/security/csrf')
      .query({ panel: 'admin' }).expect(401);
    await request(app.getHttpServer()).get('/security/csrf')
      .query({ panel: 'invalid' }).expect(400);
    const adminLogin = await request(app.getHttpServer()).post('/auth/login')
      .send({ email: 'admin@example.test', password: 'test' }).expect(201);
    const adminCookie = getCookie(adminLogin.headers['set-cookie'], ADMIN_SESSION_COOKIE);
    await request(app.getHttpServer()).get('/security/csrf')
      .query({ panel: 'bus' }).set('Cookie', adminCookie).expect(401);
  });

  it('mantiene tokens CSRF independientes si conviven ambas cookies', async () => {
    const adminLogin = await request(app.getHttpServer()).post('/auth/login')
      .send({ email: 'admin@example.test', password: 'test' }).expect(201);
    const busLogin = await request(app.getHttpServer()).post('/Auth-DashboardBus/admin')
      .send({ email: 'bus@example.test', password: 'test' }).expect(201);
    const adminCookie = getCookie(adminLogin.headers['set-cookie'], ADMIN_SESSION_COOKIE);
    const busCookie = getCookie(busLogin.headers['set-cookie'], BUS_SESSION_COOKIE);
    const both = `${adminCookie}; ${busCookie}`;
    const adminToken = await csrf(both, 'admin');
    const busToken = await csrf(both, 'bus');
    expect(adminToken).not.toBe(busToken);
    await request(app.getHttpServer()).post('/auth/logout')
      .set('Cookie', both)
      .set('Origin', 'http://localhost:5173')
      .set('x-gc-csrf-panel', 'admin')
      .set('x-gc-csrf', busToken).expect(403);
    await request(app.getHttpServer()).post('/Auth-DashboardBus/logout/admin')
      .set('Cookie', both)
      .set('Origin', 'http://localhost:5173')
      .set('x-gc-csrf-panel', 'bus')
      .set('x-gc-csrf', adminToken).expect(403);
    expect(admin.logoutAdmin).not.toHaveBeenCalled();
    expect(bus.logoutAdmin).not.toHaveBeenCalled();
  });

});
