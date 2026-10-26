import { CookieOptions } from 'express';

// Identificador estable: debe coincidir en login, guards y logout.
export const ADMIN_SESSION_COOKIE = 'gc_a7f3_v1';

export function getAdminSessionCookieOptions(
  environment: string | undefined,
  maxAge?: number,
  crossSite = false,
): CookieOptions {
  const requiresSecureCrossSiteCookie =
    environment === 'production' || crossSite;

  return {
    httpOnly: true,
    secure: requiresSecureCrossSiteCookie,
    sameSite: requiresSecureCrossSiteCookie ? 'none' : 'lax',
    path: '/',
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}
