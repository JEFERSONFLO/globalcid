import { CookieOptions, Response } from 'express';

export const BUS_SESSION_COOKIE = 'gc_b9e2_v1';

// Host-only cookie: do not share the Admin and Bus sessions across subdomains.
export function getBusSessionCookieOptions(maxAge?: number): CookieOptions {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: production,
    sameSite: 'lax',
    path: '/',
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}

export function setAuthCookies(
  res: Response,
  token: string,
  type: string,
  rememberSession?: boolean,
): void {
  const maxAge = rememberSession ? 20 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
  res.cookie(BUS_SESSION_COOKIE, token, getBusSessionCookieOptions(maxAge));
  res.cookie('userType', type, {
    ...getBusSessionCookieOptions(maxAge),
    httpOnly: false,
  });
}
