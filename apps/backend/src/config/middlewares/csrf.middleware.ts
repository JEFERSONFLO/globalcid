import { createHmac, timingSafeEqual } from 'node:crypto';
import { corsConfig } from '../cors/cors.config';
import { hashOpaqueSession } from '../../utils/auth/opaque-session';
import type { Request, Response, NextFunction } from 'express';
import { ADMIN_SESSION_COOKIE } from '../auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';


const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const HEADER = 'x-gc-csrf';

type Panel = 'admin' | 'bus';

function secret(): string {
  const value = process.env.CSRF_SECRET || process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new Error('CSRF_SECRET (or JWT_SECRET) must be at least 32 characters');
  }
  return value;
}

export function csrfToken(panel: Panel, session: string): string {
  return createHmac('sha256', secret()).update(panel).update('\0').update(session).digest('hex');
}

function safeEquals(actual: unknown, expected: string): boolean {
  if (typeof actual !== 'string' || !/^[0-9a-f]{64}$/.test(actual)) return false;
  return timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

export type SessionValidator = (panel: Panel, session: string) => Promise<boolean>;

// Lazily import the application client: E2E contract tests can inject a validator
// without creating an additional PostgreSQL connection.
async function databaseSessionValidator(panel: Panel, session: string): Promise<boolean> {
  const { prisma } = await import('../../lib/prisma');
  const hashed = hashOpaqueSession(session);
  const now = new Date();
  if (panel === 'admin') {
    const active = await prisma.staffSession.findFirst({
      where: {
        session_token: hashed,
        is_active: true,
        expires_at: { gt: now },
        account: { status: 'Active', staffUser: { staffRole: { isActive: true } } },
      },
      select: { id: true },
    });
    return Boolean(active);
  }
  const active = await prisma.companyUserSession.findFirst({
    where: {
      token: hashed, isActive: true, expiresAt: { gt: now },
      companyUser: { isActive: true, company: { status: 'ACTIVE' }, role: { isActive: true } },
    },
    select: { id: true },
  });
  return Boolean(active);
}

function allowedOrigin(req: Request): boolean {
  const configured = corsConfig.origin;
  // CSRF relies on an explicit allowlist, never wildcard CORS.
  const allowed = Array.isArray(configured) ? configured : [];
  const origin = req.get('origin');
  const referer = req.get('referer');
  if (origin) return allowed.includes(origin);
  if (!referer) return false;
  try { return allowed.includes(new URL(referer).origin); }
  catch { return false; }
}

export function createCsrfMiddleware(validateSession: SessionValidator = databaseSessionValidator) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (req.method === 'GET' && req.path === '/security/csrf') {
      res.setHeader('Cache-Control', 'no-store');
      const panel = req.query.panel;
      if (panel !== 'admin' && panel !== 'bus') {
        res.status(400).json({ message: 'Invalid panel' });
        return;
      }
      // Cross-origin GET requests are rejected even if CORS is misconfigured.
      if (req.get('origin') && !allowedOrigin(req)) {
        res.status(403).json({ code: 'CSRF_ORIGIN_INVALID' });
        return;
      }
      const name = panel === 'admin' ? ADMIN_SESSION_COOKIE : BUS_SESSION_COOKIE;
      const session = req.cookies?.[name];
      if (typeof session !== 'string' || !session) {
        res.status(401).json({ message: 'Session required' });
        return;
      }
      try {
        if (!(await validateSession(panel, session))) {
          res.status(401).json({ message: 'Session invalid or expired' });
          return;
        }
      } catch (error) { return next(error); }
      res.json({ token: csrfToken(panel, session) });
      return;
    }

    // A login establishes a new session: it must not require an existing
    // session-bound CSRF token (including when an expired cookie remains).
    // Browser-originated logins are still restricted to trusted origins.
    const path = req.path.toLowerCase();
    const isLogin = req.method === 'POST' &&
      (path === '/auth/login' || path === '/auth-dashboardbus/admin');
    if (isLogin) {
      if ((req.get('origin') || req.get('referer')) && !allowedOrigin(req)) {
        res.status(403).json({ code: 'CSRF_ORIGIN_INVALID', message: 'Untrusted request origin' });
        return;
      }
      return next();
    }

    if (!MUTATING.has(req.method)) return next();
    const admin = req.cookies?.[ADMIN_SESSION_COOKIE];
    const bus = req.cookies?.[BUS_SESSION_COOKIE];
    if (typeof admin !== 'string' && typeof bus !== 'string') return next();

    if (!allowedOrigin(req)) {
      res.status(403).json({ code: 'CSRF_ORIGIN_INVALID', message: 'Untrusted request origin' });
      return;
    }
    const panel = req.get('x-gc-csrf-panel');
    const supplied = req.get(HEADER);
    const valid = panel === 'admin'
      ? typeof admin === 'string' && safeEquals(supplied, csrfToken('admin', admin))
      : panel === 'bus' && typeof bus === 'string' && safeEquals(supplied, csrfToken('bus', bus));
    if (!valid) {
      res.status(403).json({ code: 'CSRF_INVALID', message: 'CSRF verification failed' });
      return;
    }
    next();
  };
}

export const csrfMiddleware = createCsrfMiddleware();
