import { LoginAdminController } from './auth.admin.controller';
import { ADMIN_SESSION_COOKIE } from 'src/config/auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';

function response() {
  return { cookie: jest.fn(), clearCookie: jest.fn(), send: jest.fn((v) => v) };
}
describe('controller Admin: ciclo cookie opaca', () => {
  const useCase = { excute: jest.fn(), logoutAdmin: jest.fn(), validateAdminToken: jest.fn() };
  const controller = new LoginAdminController(useCase as any, {} as any);
  beforeEach(() => jest.clearAllMocks());

  it('login emite solo cookie Admin HttpOnly', async () => {
    useCase.excute.mockResolvedValue({ access_token: 'raw-admin-token' });
    const res = response();
    await controller.loginadmin({ headers: {}, ip: '127.0.0.1' } as any, res as any,
      { email: 'test@example.com', password: 'test', remember_session: false } as any);
    expect(res.cookie).toHaveBeenCalledWith(ADMIN_SESSION_COOKIE, 'raw-admin-token',
      expect.objectContaining({ httpOnly: true, path: '/' }));
  });

  it('logout revoca la sesion propia y elimina su cookie, no la del Bus', async () => {
    const res = response();
    await controller.logoutadmin({ cookies: { [ADMIN_SESSION_COOKIE]: 'raw-admin-token',
      [BUS_SESSION_COOKIE]: 'another-token' } } as any, res as any);
    expect(useCase.logoutAdmin).toHaveBeenCalledWith('raw-admin-token');
    expect(res.clearCookie).toHaveBeenCalledWith(ADMIN_SESSION_COOKIE, expect.any(Object));
    expect(res.clearCookie).not.toHaveBeenCalledWith(BUS_SESSION_COOKIE, expect.anything());
  });
});
