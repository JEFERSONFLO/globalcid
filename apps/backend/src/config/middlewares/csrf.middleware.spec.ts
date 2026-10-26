import { csrfMiddleware, csrfToken } from './csrf.middleware';

describe('CSRF opaque sessions', () => {
  const oldSecret = process.env.CSRF_SECRET;
  beforeAll(() => { process.env.CSRF_SECRET = 'test-only-secret-that-is-long-enough-00000000'; });
  afterAll(() => {
    if (oldSecret === undefined) delete process.env.CSRF_SECRET;
    else process.env.CSRF_SECRET = oldSecret;
  });

  function execute(method: string, cookies: Record<string, string>, header?: string) {
    const req = { method, path: '/private/action', cookies, get: (key: string) => key === 'x-gc-csrf-panel' ? 'admin' : key === 'origin' ? 'http://localhost:5173' : key === 'x-gc-csrf' ? header : undefined } as any;
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as any;
    const next = jest.fn();
    csrfMiddleware(req, res, next);
    return { res, next };
  }

  it('rejects modifying requests without a CSRF header', () => {
    const { res, next } = execute('POST', { gc_a7f3_v1: 'secret-session' });
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
  it('accepts the matching admin token', () => {
    const { next } = execute('PATCH', { gc_a7f3_v1: 'abc' }, csrfToken('admin', 'abc'));
    expect(next).toHaveBeenCalledTimes(1);
  });
  it('does not accept a bus token as admin CSRF', () => {
    const { res } = execute('DELETE', { gc_a7f3_v1: 'abc' }, csrfToken('bus', 'abc'));
    expect(res.status).toHaveBeenCalledWith(403);
  });
  it('allows GET and unauthenticated login requests', () => {
    expect(execute('GET', { gc_a7f3_v1: 'abc' }).next).toHaveBeenCalled();
    expect(execute('POST', {}).next).toHaveBeenCalled();
  });
});
