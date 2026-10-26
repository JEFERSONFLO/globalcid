/// <reference types="jest" />

import { ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto as AdminLoginDto } from 'src/aplication/dtos/admin/login.dto';
import { LoginDto as AppLoginDto } from 'src/aplication/dtos/app/app.login.dto';
import { LoginDto as DashboardBusLoginDto } from 'src/aplication/dtos/panelbus/dashboard-bus/auth/login.dto';
import { LoginAdminUseCase } from 'src/aplication/use-cases/admin/auth/login.admin.use-case';
import { GoogleLoginUseCase } from 'src/aplication/use-cases/app/auth/google.login.use-case';
import { LoginUseCase } from 'src/aplication/use-cases/app/auth/login.use-case';
import { AuthDashboardBusUseCase } from 'src/aplication/use-cases/panelbus/DashaboardBus/Auth/Auth.DashboardBus.use-case';
import { LoginAdminController } from 'src/presentation/rest/admin/auth/auth.admin.controller';
import { GoogleLoginController } from 'src/presentation/rest/app/auth/login.google.controller';
import { LoginController } from 'src/presentation/rest/app/auth/login.controller';
import { AuthDashboardBusController } from 'src/presentation/rest/panelbus/auth/auth.dashboard.bus.controller';
import { PrismaLoginAdminRepository } from 'src/infrastructure/persistence/prisma/admin/auth/login-admin.repository';
import { PrismaLoginRepository } from 'src/infrastructure/persistence/prisma/app/auth/login.repository';
import { PrismaAuthDashboardBusRepository } from 'src/infrastructure/persistence/prisma/panelbus/dashboard-bus/Auth/Auth.DashboardBus.repository';
import { prisma } from 'src/lib/prisma';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    account: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    loginLog: {
      create: jest.fn(),
    },
    session: {
      updateMany: jest.fn(),
      create: jest.fn(),
    },
    staffAccount: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    staffLoginLog: {
      create: jest.fn(),
    },
    staffSession: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    companyUser: {
      findUnique: jest.fn(),
    },
    companyUserSession: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));
jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));
jest.mock('src/infrastructure/persistence/prisma/app/auth/google-login.repository', () => ({
  PrismaGoogleRepository: jest.fn(),
}));
jest.mock('src/infrastructure/services/auth/google-auth.service', () => ({
  GoogleAuthService: jest.fn(),
}));

const mockPrisma = prisma as any;

const TWO_HOURS = 2 * 60 * 60 * 1000;
const TWENTY_DAYS = 20 * 24 * 60 * 60 * 1000;

afterEach(() => {
  jest.restoreAllMocks();
});

function requestMock(headers: Record<string, string | string[]> = {}, ip = '127.0.0.1') {
  return {
    headers,
    ip,
    cookies: {},
  };
}

function responseMock() {
  const res = {
    cookie: jest.fn(),
    clearCookie: jest.fn(),
    send: jest.fn(),
    status: jest.fn(),
  };

  res.cookie.mockReturnValue(res);
  res.clearCookie.mockReturnValue(res);
  res.send.mockImplementation(body => body);
  res.status.mockReturnValue(res);

  return res;
}

describe('logins controllers', () => {
  it('envia el login de app al caso de uso con ip y user-agent', async () => {
    const dto: AppLoginDto = {
      email: 'app@test.com',
      password: 'Password123!',
    };
    const loginUseCase = {
      excute: jest.fn().mockResolvedValue({ access_token: 'app-token' }),
    };
    const controller = new LoginController(loginUseCase as unknown as LoginUseCase);

    await expect(
      controller.login(
        requestMock(
          { 'x-forwarded-for': '10.0.0.10', 'user-agent': 'Jest Agent' },
          '127.0.0.2',
        ) as any,
        dto,
      ),
    ).resolves.toEqual({ access_token: 'app-token' });

    expect(loginUseCase.excute).toHaveBeenCalledWith(dto, '10.0.0.10', 'Jest Agent');
  });

  it('envia el login de Google app al caso de uso con ip y user-agent', async () => {
    const googleLoginUseCase = {
      execute: jest.fn().mockResolvedValue({ access_token: 'google-token' }),
    };
    const controller = new GoogleLoginController(
      googleLoginUseCase as unknown as GoogleLoginUseCase,
    );

    await expect(
      controller.loginWithGoogle(
        requestMock(
          { 'x-forwarded-for': ['10.0.0.11'], 'user-agent': 'Google Agent' },
          '127.0.0.3',
        ) as any,
        { idToken: 'id-token' },
      ),
    ).resolves.toEqual({ access_token: 'google-token' });

    expect(googleLoginUseCase.execute).toHaveBeenCalledWith(
      'id-token',
      '10.0.0.11',
      'Google Agent',
    );
  });

  it('crea cookie de admin con duracion larga cuando remember_session es true', async () => {
    const dto: AdminLoginDto = {
      email: 'admin@test.com',
      password: 'Password123!',
      remember_session: true,
    };
    const authUseCase = {
      excute: jest.fn().mockResolvedValue({ access_token: 'admin-token' }),
    };
    const controller = new LoginAdminController(
      authUseCase as unknown as LoginAdminUseCase,
      {} as JwtService,
    );
    const res = responseMock();

    await expect(
      controller.loginadmin(
        requestMock(
          { 'x-forwarded-for': '10.0.0.12', 'user-agent': 'Admin Agent' },
          '127.0.0.4',
        ) as any,
        res as any,
        dto,
      ),
    ).resolves.toEqual({ ok: true, message: 'Admin logged in' });

    expect(authUseCase.excute).toHaveBeenCalledWith(dto, '10.0.0.12', 'Admin Agent');
    expect(res.cookie).toHaveBeenCalledWith('access_token', 'admin-token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: TWENTY_DAYS,
    });
  });

  it('crea cookies de panel bus con token y tipo de usuario', async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);

    const dto: DashboardBusLoginDto = {
      email: 'bus@test.com',
      password: 'Password123!',
      remember_session: false,
    };
    const authUseCase = {
      excute: jest.fn().mockResolvedValue({
        access_token: 'bus-token',
        type: 'BUS',
      }),
    };
    const controller = new AuthDashboardBusController(
      {} as JwtService,
      authUseCase as unknown as AuthDashboardBusUseCase,
    );
    const res = responseMock();

    await expect(
      controller.loginadmin(
        requestMock(
          { 'x-forwarded-for': '10.0.0.13', 'user-agent': 'Bus Agent' },
          '127.0.0.5',
        ) as any,
        res as any,
        dto,
      ),
    ).resolves.toEqual({ message: 'Admin logged in' });

    expect(authUseCase.excute).toHaveBeenCalledWith(dto, '10.0.0.13', 'Bus Agent');
    expect(res.cookie).toHaveBeenCalledWith('access_token', 'bus-token', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      domain: '.vynacode.com',
      maxAge: TWO_HOURS,
    });
    expect(res.cookie).toHaveBeenCalledWith('userType', 'BUS', {
      httpOnly: false,
      secure: true,
      sameSite: 'none',
      maxAge: TWO_HOURS,
    });
  });
});

describe('login use cases', () => {
  it('LoginUseCase delega el login de app al repositorio', async () => {
    const dto: AppLoginDto = {
      email: 'app@test.com',
      password: 'Password123!',
    };
    const repository = {
      login: jest.fn().mockResolvedValue({ access_token: 'app-token' }),
    };
    const useCase = new LoginUseCase(repository as unknown as PrismaLoginRepository);

    await expect(useCase.excute(dto, 'ip', 'agent')).resolves.toEqual({
      access_token: 'app-token',
    });
    expect(repository.login).toHaveBeenCalledWith(dto, 'ip', 'agent');
  });

  it('GoogleLoginUseCase crea usuario cuando Google devuelve un email nuevo', async () => {
    const googleUser = {
      email: 'new@test.com',
      name: 'New User',
      picture: 'avatar.png',
      sub: 'google-sub',
    };
    const googleAuthService = {
      verifyIdToken: jest.fn().mockResolvedValue(googleUser),
    };
    const repository = {
      findByEmail: jest.fn().mockResolvedValue(null),
      createFromGoogle: jest.fn().mockResolvedValue({ access_token: 'new-token' }),
      loginExistingUser: jest.fn(),
    };
    const useCase = new GoogleLoginUseCase(googleAuthService as any, repository as any);

    await expect(useCase.execute('id-token', 'ip', 'agent')).resolves.toEqual({
      access_token: 'new-token',
    });
    expect(googleAuthService.verifyIdToken).toHaveBeenCalledWith('id-token');
    expect(repository.findByEmail).toHaveBeenCalledWith('new@test.com');
    expect(repository.createFromGoogle).toHaveBeenCalledWith(googleUser, 'ip', 'agent');
    expect(repository.loginExistingUser).not.toHaveBeenCalled();
  });

  it('GoogleLoginUseCase inicia sesion cuando el usuario ya existe', async () => {
    const googleUser = {
      email: 'existing@test.com',
      name: 'Existing User',
      picture: 'avatar.png',
      sub: 'google-sub',
    };
    const existingAccount = {
      id: 'account-1',
      email: 'existing@test.com',
      role: 'User',
      status: 'Active',
      identities: [{ provider: 'google', providerId: 'google-sub' }],
    };
    const googleAuthService = {
      verifyIdToken: jest.fn().mockResolvedValue(googleUser),
    };
    const repository = {
      findByEmail: jest.fn().mockResolvedValue(existingAccount),
      createFromGoogle: jest.fn(),
      linkGoogleIdentity: jest.fn(),
      loginExistingUser: jest.fn().mockResolvedValue({ access_token: 'existing-token' }),
    };
    const useCase = new GoogleLoginUseCase(googleAuthService as any, repository as any);

    await expect(useCase.execute('id-token', 'ip', 'agent')).resolves.toEqual({
      access_token: 'existing-token',
    });
    expect(repository.loginExistingUser).toHaveBeenCalledWith(existingAccount, 'ip', 'agent');
    expect(repository.createFromGoogle).not.toHaveBeenCalled();
  });

  it('LoginAdminUseCase delega login, validacion y logout al repositorio', async () => {
    const dto: AdminLoginDto = {
      email: 'admin@test.com',
      password: 'Password123!',
      remember_session: false,
    };
    const repository = {
      login: jest.fn().mockResolvedValue({ access_token: 'admin-token' }),
      validateAdminToken: jest.fn().mockResolvedValue({ id: 'session-1' }),
      logoutAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new LoginAdminUseCase(repository as unknown as PrismaLoginAdminRepository);

    await expect(useCase.excute(dto, 'ip', 'agent')).resolves.toEqual({
      access_token: 'admin-token',
    });
    await expect(useCase.validateAdminToken('admin-token')).resolves.toEqual({
      id: 'session-1',
    });
    await expect(useCase.logoutAdmin('admin-token')).resolves.toBe(true);

    expect(repository.login).toHaveBeenCalledWith(dto, 'ip', 'agent');
    expect(repository.validateAdminToken).toHaveBeenCalledWith('admin-token');
    expect(repository.logoutAdmin).toHaveBeenCalledWith('admin-token');
  });

  it('AuthDashboardBusUseCase delega login, validacion y logout al repositorio', async () => {
    const dto: DashboardBusLoginDto = {
      email: 'bus@test.com',
      password: 'Password123!',
      remember_session: true,
    };
    const repository = {
      login: jest.fn().mockResolvedValue({ access_token: 'bus-token' }),
      validateAdminToken: jest.fn().mockResolvedValue({ id: 'session-1' }),
      logoutAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new AuthDashboardBusUseCase(
      repository as unknown as PrismaAuthDashboardBusRepository,
    );

    await expect(useCase.excute(dto, 'ip', 'agent')).resolves.toEqual({
      access_token: 'bus-token',
    });
    await expect(useCase.validateAdminToken('bus-token')).resolves.toEqual({
      id: 'session-1',
    });
    await expect(useCase.logoutAdmin('bus-token')).resolves.toBe(true);

    expect(repository.login).toHaveBeenCalledWith(dto, 'ip', 'agent');
    expect(repository.validateAdminToken).toHaveBeenCalledWith('bus-token');
    expect(repository.logoutAdmin).toHaveBeenCalledWith('bus-token');
  });
});

describe('PrismaLoginRepository app', () => {
  let jwtService: { sign: jest.Mock };
  let repository: PrismaLoginRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    jwtService = { sign: jest.fn().mockReturnValue('app-token') };
    repository = new PrismaLoginRepository(jwtService as unknown as JwtService);
    mockPrisma.loginLog.create.mockResolvedValue({});
    mockPrisma.account.update.mockResolvedValue({});
    mockPrisma.session.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.session.create.mockResolvedValue({});
    mockPrisma.$transaction.mockImplementation(async (callback: any) =>
      callback(mockPrisma),
    );
  });

  it('retorna token y crea sesion para credenciales validas', async () => {
    mockPrisma.account.findUnique.mockResolvedValue({
      id: 'account-1',
      email: 'app@test.com',
      password: 'hashed-password',
      role: 'User',
      status: 'Active',
      failedLoginAttempts: 0,
      lockUntil: null,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(
      repository.login({ email: 'app@test.com', password: 'Password123!' }, 'ip', 'agent'),
    ).resolves.toEqual({ access_token: 'app-token' });

    expect(jwtService.sign).toHaveBeenCalledWith(
      { id: 'account-1', email: 'app@test.com', role: 'User' },
      { expiresIn: 60 * 60 * 24 * 7 },
    );
    expect(mockPrisma.session.updateMany).toHaveBeenCalledWith({
      where: { account_id: 'account-1', is_active: true },
      data: { is_active: false },
    });
    expect(mockPrisma.session.create).toHaveBeenCalledWith({
      data: {
        account_id: 'account-1',
        session_token:
          '7f14c33dfe13ac4af4884e14da5760f9b930205aa8055478c3e74296470d71af',
        expires_at: expect.any(Date),
        is_active: true,
      },
    });
    expect(mockPrisma.loginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: 'account-1',
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: true,
      },
    });
  });

  it('rechaza cuando el correo no existe o la cuenta no esta activa', async () => {
    mockPrisma.account.findUnique.mockResolvedValue(null);

    await expect(
      repository.login({ email: 'missing@test.com', password: 'Password123!' }, 'ip', 'agent'),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(mockPrisma.loginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: null,
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: false,
      },
    });
    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('rechaza cuando la contrasena es incorrecta', async () => {
    mockPrisma.account.findUnique.mockResolvedValue({
      id: 'account-1',
      email: 'app@test.com',
      password: 'hashed-password',
      role: 'User',
      status: 'Active',
      failedLoginAttempts: 0,
      lockUntil: null,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      repository.login({ email: 'app@test.com', password: 'wrong' }, 'ip', 'agent'),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(mockPrisma.loginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: 'account-1',
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: false,
      },
    });
    expect(mockPrisma.session.create).not.toHaveBeenCalled();
  });
});

describe('PrismaLoginAdminRepository', () => {
  let jwtService: { sign: jest.Mock };
  let mailService: { sendLoginVerificationCode: jest.Mock };
  let repository: PrismaLoginAdminRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    (bcrypt.compare as jest.Mock).mockReset();
    jwtService = { sign: jest.fn().mockReturnValue('admin-token') };
    mailService = {
      sendLoginVerificationCode: jest.fn().mockResolvedValue(undefined),
    };
    repository = new PrismaLoginAdminRepository(
      jwtService as unknown as JwtService,
      mailService as any,
    );
    mockPrisma.staffLoginLog.create.mockResolvedValue({});
    mockPrisma.staffSession.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.staffSession.create.mockResolvedValue({});
  });

  it('no revela si el correo no existe, la cuenta esta inactiva o la contrasena es incorrecta', async () => {
    const attempt = () =>
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      );

    mockPrisma.staffAccount.findUnique.mockResolvedValueOnce(null);
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);
    const missing = await attempt().catch(error => error);

    mockPrisma.staffAccount.findUnique.mockResolvedValueOnce({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Inactive',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);
    const inactive = await attempt().catch(error => error);

    mockPrisma.staffAccount.findUnique.mockResolvedValueOnce({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);
    mockPrisma.staffAccount.update.mockResolvedValueOnce({
      failedLoginAttempts: 1,
    });
    const wrong = await attempt().catch(error => error);

    expect(missing.getStatus()).toBe(401);
    expect(inactive.getStatus()).toBe(401);
    expect(wrong.getStatus()).toBe(401);
    expect(missing.getResponse()).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Credenciales inválidas',
    });
    expect(inactive.getResponse()).toEqual(missing.getResponse());
    expect(wrong.getResponse()).toEqual(missing.getResponse());
    expect(bcrypt.compare).toHaveBeenCalledTimes(3);
  });

  it('rechaza credenciales válidas cuando el rol Staff está inactivo', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 0,
      lockUntil: null,
      loginVerificationCodeHash: null,
      loginVerificationExpiresAt: null,
      loginVerificationAttempts: 0,
      staffUser: {
        staffRole: {
          isActive: false,
        },
      },
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'INVALID_CREDENTIALS',
        message: 'Credenciales inválidas',
      },
    });
    expect(mockPrisma.staffSession.create).not.toHaveBeenCalled();
  });

  it('bloquea la cuenta en el quinto fallo sin crear ni enviar un desafio', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 4,
      lockUntil: null,
      loginVerificationCodeHash: null,
      loginVerificationExpiresAt: null,
      loginVerificationAttempts: 0,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    mockPrisma.staffAccount.update
      .mockResolvedValueOnce({ failedLoginAttempts: 5 })
      .mockResolvedValueOnce({});

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'wrong',
          remember_session: false,
        },
        '203.0.113.10',
        'Security Agent',
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'INVALID_CREDENTIALS',
        message: 'Credenciales inválidas',
      },
    });

    expect(mockPrisma.staffAccount.update).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: { id: 'staff-1' },
        data: {
          failedLoginAttempts: { increment: 1 },
          lastFailedLoginAt: expect.any(Date),
        },
      }),
    );
    expect(mockPrisma.staffAccount.update).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: { id: 'staff-1' },
        data: {
          lockUntil: expect.any(Date),
        },
      }),
    );
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(mailService.sendLoginVerificationCode).not.toHaveBeenCalled();
  });

  it('crea y envia el desafio cuando la contrasena correcta se usa durante el bloqueo', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: null,
      loginVerificationExpiresAt: null,
      loginVerificationAttempts: 0,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-verification-code');
    mockPrisma.staffAccount.update.mockResolvedValue({});

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'LOGIN_VERIFICATION_REQUIRED',
        message: 'Se requiere el código enviado a tu correo.',
      },
    });
    expect(mockPrisma.staffAccount.update).toHaveBeenCalledWith({
      where: { id: 'staff-1' },
      data: {
        loginVerificationCodeHash: 'hashed-verification-code',
        loginVerificationExpiresAt: expect.any(Date),
        loginVerificationAttempts: 0,
        loginVerificationSentAt: expect.any(Date),
      },
    });
    expect(mailService.sendLoginVerificationCode).toHaveBeenCalledWith(
      'admin@test.com',
      expect.stringMatching(/^\d{6}$/),
      'ip',
      'agent',
    );
    expect(mockPrisma.staffSession.create).not.toHaveBeenCalled();
  });

  it('no reenvia un desafio vigente al repetir la contrasena correcta', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: 'hashed-code',
      loginVerificationExpiresAt: new Date(Date.now() + 60_000),
      loginVerificationAttempts: 0,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toMatchObject({
      response: { code: 'LOGIN_VERIFICATION_REQUIRED' },
    });

    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(mailService.sendLoginVerificationCode).not.toHaveBeenCalled();
  });

  it('no reenvia el codigo durante un bloqueo existente', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: 'hashed-code',
      loginVerificationExpiresAt: new Date(Date.now() + 60_000),
      loginVerificationAttempts: 0,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    mockPrisma.staffAccount.update.mockResolvedValue({
      failedLoginAttempts: 6,
    });

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'wrong',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mailService.sendLoginVerificationCode).not.toHaveBeenCalled();
  });

  it('rechaza un codigo vencido sin compararlo', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: 'hashed-code',
      loginVerificationExpiresAt: new Date(Date.now() - 1),
      loginVerificationAttempts: 0,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
          verification_code: '123456',
        },
        'ip',
        'agent',
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'INVALID_VERIFICATION_CODE',
        message: 'Código inválido o expirado',
      },
    });
    expect(bcrypt.compare).toHaveBeenCalledTimes(1);
  });

  it('rechaza un codigo incorrecto e incrementa sus intentos', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: 'hashed-code',
      loginVerificationExpiresAt: new Date(Date.now() + 60_000),
      loginVerificationAttempts: 2,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    mockPrisma.staffAccount.update.mockResolvedValue({
      loginVerificationAttempts: 3,
    });

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
          verification_code: '654321',
        },
        'ip',
        'agent',
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'INVALID_VERIFICATION_CODE',
        message: 'Código inválido o expirado',
      },
    });
    expect(mockPrisma.staffAccount.update).toHaveBeenCalledWith({
      where: { id: 'staff-1' },
      data: { loginVerificationAttempts: { increment: 1 } },
      select: { loginVerificationAttempts: true },
    });
  });

  it('invalida el desafio despues del quinto codigo incorrecto', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: 'hashed-code',
      loginVerificationExpiresAt: new Date(Date.now() + 60_000),
      loginVerificationAttempts: 4,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    mockPrisma.staffAccount.update
      .mockResolvedValueOnce({ loginVerificationAttempts: 5 })
      .mockResolvedValueOnce({});

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
          verification_code: '654321',
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mockPrisma.staffAccount.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'staff-1' },
      data: {
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
      },
    });
  });

  it('limpia la proteccion y crea la sesion con un codigo valido', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
      failedLoginAttempts: 5,
      lockUntil: new Date(Date.now() + 60_000),
      loginVerificationCodeHash: 'hashed-code',
      loginVerificationExpiresAt: new Date(Date.now() + 60_000),
      loginVerificationAttempts: 1,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true).mockResolvedValueOnce(true);
    mockPrisma.staffAccount.update.mockResolvedValue({});

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
          verification_code: '123456',
        },
        'ip',
        'agent',
      ),
    ).resolves.toEqual({ access_token: 'admin-token' });
    expect(mockPrisma.staffAccount.update).toHaveBeenCalledWith({
      where: { id: 'staff-1' },
      data: {
        failedLoginAttempts: 0,
        lastFailedLoginAt: null,
        lockUntil: null,
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: null,
      },
    });
    expect(mockPrisma.staffSession.create).toHaveBeenCalled();
  });

  it('retorna token y crea sesion larga cuando remember_session es true', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: true,
        },
        'ip',
        'agent',
      ),
    ).resolves.toEqual({ access_token: 'admin-token' });

    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'staff-1',
        email: 'admin@test.com',
        ip: 'ip',
        userAgent: 'agent',
      }),
      { expiresIn: '20d', secret: process.env.JWT_SECRET },
    );
    expect(mockPrisma.staffSession.create).toHaveBeenCalledWith({
      data: {
        account_id: 'staff-1',
        session_token: 'admin-token',
        expires_at: expect.any(Date),
        is_active: true,
      },
    });
    expect(mockPrisma.staffLoginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: 'staff-1',
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: true,
      },
    });
  });

  it('retorna UnauthorizedException cuando el correo admin no existe', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue(null);

    await expect(
      repository.login(
        {
          email: 'missing@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(mockPrisma.staffLoginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: null,
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: false,
      },
    });
  });

  it('retorna UnauthorizedException generica cuando el admin esta inactivo', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Inactive',
    });

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(bcrypt.compare).toHaveBeenCalledWith('Password123!', 'hashed-password');
  });

  it('retorna UnauthorizedException generica cuando la contrasena admin es incorrecta', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@test.com',
      password: 'hashed-password',
      status: 'Active',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    mockPrisma.staffAccount.update.mockResolvedValue({
      failedLoginAttempts: 1,
    });

    await expect(
      repository.login(
        {
          email: 'admin@test.com',
          password: 'wrong',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(mockPrisma.staffLoginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: 'staff-1',
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: false,
      },
    });
    expect(mockPrisma.staffSession.create).not.toHaveBeenCalled();
  });
});

describe('PrismaAuthDashboardBusRepository', () => {
  let jwtService: { sign: jest.Mock };
  let repository: PrismaAuthDashboardBusRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    jwtService = { sign: jest.fn().mockReturnValue('bus-token') };
    repository = new PrismaAuthDashboardBusRepository(jwtService as unknown as JwtService);
    mockPrisma.loginLog.create.mockResolvedValue({});
    mockPrisma.companyUserSession.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.companyUserSession.create.mockResolvedValue({});
  });

  it('retorna token y tipo de empresa para credenciales validas de panel bus', async () => {
    mockPrisma.companyUser.findUnique.mockResolvedValue({
      id: 'company-user-1',
      email: 'bus@test.com',
      password: 'hashed-password',
      isActive: true,
      role: { name: 'Admin' },
      company: {
        id: 'company-1',
        status: 'ACTIVE',
        type: 'BUS',
      },
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    await expect(
      repository.login(
        {
          email: 'bus@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).resolves.toEqual({ access_token: 'bus-token', type: 'BUS' });

    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'company-user-1',
        email: 'bus@test.com',
        role: 'Admin',
        type: 'BUS',
        ip: 'ip',
        userAgent: 'agent',
      }),
      { expiresIn: '2h', secret: process.env.JWT_SECRET },
    );
    expect(mockPrisma.companyUserSession.create).toHaveBeenCalledWith({
      data: {
        companyUserId: 'company-user-1',
        token: 'bus-token',
        expiresAt: expect.any(Date),
        isActive: true,
      },
    });
  });

  it('retorna UnauthorizedException cuando el correo de panel bus no existe', async () => {
    mockPrisma.companyUser.findUnique.mockResolvedValue(null);

    await expect(
      repository.login(
        {
          email: 'missing@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(mockPrisma.loginLog.create).toHaveBeenCalledWith({
      data: {
        account_id: null,
        login_time: expect.any(Date),
        ip_address: 'ip',
        user_agent: 'agent',
        success: false,
      },
    });
  });

  it('retorna ForbiddenException cuando el usuario de panel bus esta inactivo', async () => {
    mockPrisma.companyUser.findUnique.mockResolvedValue({
      id: 'company-user-1',
      email: 'bus@test.com',
      password: 'hashed-password',
      isActive: false,
      role: { name: 'Admin' },
      company: {
        id: 'company-1',
        status: 'ACTIVE',
        type: 'BUS',
      },
    });

    await expect(
      repository.login(
        {
          email: 'bus@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('retorna ForbiddenException cuando la empresa de panel bus esta pendiente', async () => {
    mockPrisma.companyUser.findUnique.mockResolvedValue({
      id: 'company-user-1',
      email: 'bus@test.com',
      password: 'hashed-password',
      isActive: true,
      role: { name: 'Admin' },
      company: {
        id: 'company-1',
        status: 'PENDING',
        type: 'BUS',
      },
    });

    await expect(
      repository.login(
        {
          email: 'bus@test.com',
          password: 'Password123!',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('retorna ForbiddenException cuando la contrasena de panel bus es incorrecta', async () => {
    mockPrisma.companyUser.findUnique.mockResolvedValue({
      id: 'company-user-1',
      email: 'bus@test.com',
      password: 'hashed-password',
      isActive: true,
      role: { name: 'Admin' },
      company: {
        id: 'company-1',
        status: 'ACTIVE',
        type: 'BUS',
      },
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      repository.login(
        {
          email: 'bus@test.com',
          password: 'wrong',
          remember_session: false,
        },
        'ip',
        'agent',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(mockPrisma.companyUserSession.create).not.toHaveBeenCalled();
  });
});
