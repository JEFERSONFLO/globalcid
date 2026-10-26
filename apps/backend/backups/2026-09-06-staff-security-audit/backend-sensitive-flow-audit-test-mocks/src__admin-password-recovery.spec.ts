import { prisma } from 'src/lib/prisma';
import { AdminPasswordRecoveryRepository } from 'src/infrastructure/persistence/prisma/admin/auth/admin-password-recovery.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { readFileSync } from 'node:fs';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    staffAccount: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    staffPasswordReset: {
      create: jest.fn(),
      findFirst: jest.fn(),
      updateMany: jest.fn(),
    },
    staffSession: {
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

describe('recuperación de contraseña de administradores', () => {
  const mockPrisma = prisma as any;
  const mail = { sendAdminRecoveryCode: jest.fn().mockResolvedValue(undefined) };
  const repository = new AdminPasswordRecoveryRepository(mail as any);

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(async (callback: any) =>
      callback(mockPrisma),
    );
  });

  it('no revela si el correo no pertenece a un administrador', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue(null);

    await expect(
      repository.requestCode('missing@example.com'),
    ).resolves.toEqual({
      message:
        'Si el correo está registrado, recibirás un código de restablecimiento.',
    });
    expect(mail.sendAdminRecoveryCode).not.toHaveBeenCalled();
  });

  it('obtiene el perfil del administrador para personalizar el correo', async () => {
    mockPrisma.staffAccount.findUnique.mockResolvedValue({
      id: 'staff-1',
      email: 'admin@example.com',
      status: 'Active',
      staffUser: {
        firstName: 'Ana',
        lastName: 'Torres',
        avatar: 'https://cdn.example.com/ana.png',
      },
    });

    await repository.requestCode('admin@example.com');

    expect(mail.sendAdminRecoveryCode).toHaveBeenCalledWith(
      'admin@example.com',
      expect.stringMatching(/^\d{6}$/),
      {
        firstName: 'Ana',
        lastName: 'Torres',
        avatar: 'https://cdn.example.com/ana.png',
      },
    );
  });

  it('restablece la contraseña administrativa y cierra todas sus sesiones', async () => {
    mockPrisma.staffPasswordReset.findFirst.mockResolvedValue({
      id: 'reset-1',
      used: false,
      codevalidate: true,
      expires_at: new Date(Date.now() + 60_000),
      staffAccount: { id: 'staff-1', status: 'Active' },
    });

    await expect(
      repository.resetPassword({ code: '123456', password: 'NuevaClave1!' }),
    ).resolves.toEqual({
      message: 'Contraseña actualizada correctamente. Inicia sesión nuevamente.',
    });

    expect(mockPrisma.staffAccount.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'staff-1' },
        data: expect.objectContaining({
          failedLoginAttempts: 0,
          lockUntil: null,
        }),
      }),
    );
    expect(mockPrisma.staffSession.updateMany).toHaveBeenCalledWith({
      where: { account_id: 'staff-1', is_active: true },
      data: { is_active: false },
    });
    expect(mockPrisma.staffPasswordReset.updateMany).toHaveBeenCalledWith({
      where: { account_id: 'staff-1', used: false },
      data: { used: true, token: null, codevalidate: false },
    });
  });
});

describe('límite del módulo de recuperación Staff', () => {
  it('no registra el flujo de recuperación de Account dentro de AdminAuthModule', () => {
    const moduleSource = readFileSync(
      require.resolve('src/presentation/rest/admin/auth/admin.auth.module'),
      'utf8',
    );

    expect(moduleSource).not.toContain('RecoverPasswordUseCase');
    expect(moduleSource).not.toContain('PrismaRecoverPasswordRepository');
  });
});

describe('correo de recuperación administrativa', () => {
  it('entrega al template todos los campos que este requiere', async () => {
    const mailerService = { sendMail: jest.fn().mockResolvedValue(undefined) };
    const mailService = new MailService(mailerService as any);

    await (mailService as any).sendAdminRecoveryCode('admin@example.com', '123456', {
      firstName: 'Ana',
      lastName: 'Torres',
      avatar: 'https://cdn.example.com/ana.png',
    });

    expect(mailerService.sendMail).toHaveBeenCalledWith({
      to: 'admin@example.com',
      subject: 'Código para restablecer tu contraseña de administrador',
      template: './recoverpassword',
      context: {
        firstName: 'Ana',
        lastName: 'Torres',
        avatar: 'https://cdn.example.com/ana.png',
        email: 'admin@example.com',
        code: '123456',
      },
    });
  });
});
