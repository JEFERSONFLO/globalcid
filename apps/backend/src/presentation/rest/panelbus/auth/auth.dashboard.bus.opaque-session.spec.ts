import { AuthDashboardBusController } from './auth.dashboard.bus.controller';
import { ADMIN_SESSION_COOKIE } from 'src/config/auth/admin-session-cookie.config';
import { BUS_SESSION_COOKIE } from 'src/utils/setAuthCookies/setAuthCookies';

function response() {
  const res = { cookie: jest.fn(), clearCookie: jest.fn(), send: jest.fn((v) => v), status: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}
describe('controller Bus: ciclo cookie opaca', () => {
  const useCase = { excute: jest.fn(), logoutAdmin: jest.fn(), validateAdminToken: jest.fn() };
  const controller = new AuthDashboardBusController({} as any, useCase as any);
  beforeEach(() => jest.clearAllMocks());

  it('login emite solo cookie de sesion Bus HttpOnly', async () => {
    useCase.excute.mockResolvedValue({ access_token: 'raw-bus-token', type: 'COMPANY' });
    const res = response();
    await controller.loginadmin({ headers: {}, ip: '127.0.0.1' } as any, res as any,
      { email: 'test@example.com', password: 'test', remember_session: false } as any);
    expect(res.cookie).toHaveBeenCalledWith(BUS_SESSION_COOKIE, 'raw-bus-token',
      expect.objectContaining({ httpOnly: true, path: '/' }));
  });

  it('logout revoca la sesion Bus y no borra cookie Admin', async () => {
    const res = response();
    await controller.logoutadmin({ cookies: { [BUS_SESSION_COOKIE]: 'raw-bus-token',
      [ADMIN_SESSION_COOKIE]: 'another-token' } } as any, res as any);
    expect(useCase.logoutAdmin).toHaveBeenCalledWith('raw-bus-token');
    expect(res.clearCookie).toHaveBeenCalledWith(BUS_SESSION_COOKIE, expect.any(Object));
    expect(res.clearCookie).not.toHaveBeenCalledWith(ADMIN_SESSION_COOKIE, expect.anything());
  });
});
