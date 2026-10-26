import 'reflect-metadata';
import { ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { StaffRolesUseCase } from 'src/aplication/use-cases/admin/staff-roles/staff-roles.use-case';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { PrismaStaffRolesRepository } from 'src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository';
import { prisma } from 'src/lib/prisma';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

jest.mock('src/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
    staffAccount: {
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    staffRole: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    staffUser: {
      count: jest.fn(),
    },
  },
}));

const prismaMock = prisma as any;
const actorId = '0110f610-e840-4ad7-a117-8a652592ee25';
const targetId = '0c15cbad-3259-438a-812c-c0af01b38a5f';
const fallbackRoleId = '65020bd4-1fc2-41aa-849f-f396eebdb712';
const masterRoleId = 'f6498ed1-61a9-4568-9814-94a587f34f43';

function actorAccount() {
  return {
    id: actorId,
    email: 'master@example.com',
    password: 'hashed-password',
    status: 'Active',
    loginVerificationCodeHash: 'hashed-otp',
    loginVerificationExpiresAt: new Date(Date.now() + 60_000),
    loginVerificationAttempts: 0,
    staffUser: {
      id: 'actor-user',
      staffRole: {
        id: masterRoleId,
        name: 'Administrador',
        isActive: true,
      },
    },
  };
}

function targetAccount() {
  return {
    id: targetId,
    status: 'Active',
    staffUser: {
      id: 'target-user',
      staffRole: {
        id: fallbackRoleId,
        name: 'Operaciones',
        isActive: true,
      },
    },
  };
}

function fallbackRole() {
  return {
    id: fallbackRoleId,
    name: 'Operaciones',
    isActive: true,
  };
}

describe('transferencia del único rol Administrador', () => {
  let jwtService: { signAsync: jest.Mock; verifyAsync: jest.Mock };
  let mailService: { sendMasterRoleTransferCode: jest.Mock };
  let repository: PrismaStaffRolesRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-challenge'),
      verifyAsync: jest.fn(),
    };
    mailService = {
      sendMasterRoleTransferCode: jest.fn().mockResolvedValue(undefined),
    };
    repository = new PrismaStaffRolesRepository(
      jwtService as unknown as JwtService,
      mailService as unknown as MailService,
    );
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-otp');
    prismaMock.staffUser.count.mockResolvedValue(1);
  });

  it('reserva la transferencia exclusivamente al actor con rol maestro', async () => {
    const useCase = new StaffRolesUseCase(repository);

    await expect(
      useCase.requestMasterTransfer(
        {
          id: actorId,
          role: { id: fallbackRoleId, name: 'Operaciones' },
          permissions: ['transfer_master_role'],
        },
        {
          targetAccountId: targetId,
          previousMasterRoleId: fallbackRoleId,
          password: 'Password123!',
        },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(prismaMock.staffAccount.findUnique).not.toHaveBeenCalled();
  });

  it('crea un desafío opaco y envía el OTP únicamente al Administrador actual', async () => {
    prismaMock.staffAccount.findUnique
      .mockResolvedValueOnce(actorAccount())
      .mockResolvedValueOnce(targetAccount());
    prismaMock.staffRole.findUnique.mockResolvedValue(fallbackRole());
    prismaMock.staffAccount.update.mockResolvedValue({});

    const result = await repository.requestMasterTransfer(actorId, {
      targetAccountId: targetId,
      previousMasterRoleId: fallbackRoleId,
      password: 'Password123!',
    });

    expect(result).toEqual({
      challengeToken: 'signed-challenge',
      expiresInSeconds: 900,
    });
    expect(jwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: 'master-role-transfer',
        actorId,
        targetAccountId: targetId,
        previousMasterRoleId: fallbackRoleId,
        nonce: expect.any(String),
      }),
      { expiresIn: '15m' },
    );
    expect(prismaMock.staffAccount.update).toHaveBeenCalledWith({
      where: { id: actorId },
      data: {
        loginVerificationCodeHash: 'hashed-otp',
        loginVerificationExpiresAt: expect.any(Date),
        loginVerificationAttempts: 0,
        loginVerificationSentAt: expect.any(Date),
      },
    });
    expect(mailService.sendMasterRoleTransferCode).toHaveBeenCalledWith(
      'master@example.com',
      expect.stringMatching(/^\d{6}$/),
    );
  });

  it('rechaza la solicitud cuando ya hay más de un usuario maestro', async () => {
    prismaMock.staffAccount.findUnique.mockResolvedValue(actorAccount());
    prismaMock.staffUser.count.mockResolvedValue(2);

    await expect(
      repository.requestMasterTransfer(actorId, {
        targetAccountId: targetId,
        previousMasterRoleId: fallbackRoleId,
        password: 'Password123!',
      }),
    ).rejects.toMatchObject({
      response: {
        statusCode: 409,
        error: 'Conflict',
        message: 'MASTER_ROLE_INVARIANT_BROKEN',
      },
    });
  });

  it('transfiere roles, reclama el desafío y revoca ambas sesiones atómicamente', async () => {
    const challenge = {
      purpose: 'master-role-transfer',
      actorId,
      targetAccountId: targetId,
      previousMasterRoleId: fallbackRoleId,
      nonce: 'challenge-nonce',
    };
    jwtService.verifyAsync.mockResolvedValue(challenge);
    prismaMock.staffAccount.findUnique.mockResolvedValue(actorAccount());
    const tx = {
      staffAccount: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        findUnique: jest.fn()
          .mockResolvedValueOnce(actorAccount())
          .mockResolvedValueOnce(targetAccount()),
      },
      staffRole: {
        findUnique: jest.fn()
          .mockResolvedValueOnce({ id: masterRoleId, name: 'Administrador', isActive: true })
          .mockResolvedValueOnce(fallbackRole()),
      },
      staffUser: {
        count: jest.fn().mockResolvedValue(1),
        update: jest.fn().mockResolvedValue({}),
      },
      staffSession: {
        updateMany: jest.fn().mockResolvedValue({ count: 2 }),
      },
    };
    prismaMock.$transaction.mockImplementation(async (callback: (client: any) => unknown) =>
      callback(tx),
    );

    const result = await repository.confirmMasterTransfer(actorId, {
      challengeToken: 'signed-challenge',
      verificationCode: '123456',
    });

    expect(result).toEqual({ transferred: true });
    expect(bcrypt.compare).toHaveBeenCalledWith(
      '123456:challenge-nonce',
      'hashed-otp',
    );
    expect(tx.staffAccount.updateMany).toHaveBeenCalledWith({
      where: {
        id: actorId,
        loginVerificationCodeHash: 'hashed-otp',
        loginVerificationExpiresAt: { gt: expect.any(Date) },
        loginVerificationAttempts: { lt: 5 },
      },
      data: {
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: null,
      },
    });
    expect(tx.staffUser.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'target-user' },
      data: { staffRoleId: masterRoleId },
    });
    expect(tx.staffUser.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'actor-user' },
      data: { staffRoleId: fallbackRoleId },
    });
    expect(tx.staffSession.updateMany).toHaveBeenCalledWith({
      where: {
        account_id: { in: [actorId, targetId] },
        is_active: true,
      },
      data: { is_active: false },
    });
  });

  it('incrementa intentos y no inicia la transacción con OTP incorrecto', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      purpose: 'master-role-transfer',
      actorId,
      targetAccountId: targetId,
      previousMasterRoleId: fallbackRoleId,
      nonce: 'challenge-nonce',
    });
    prismaMock.staffAccount.findUnique.mockResolvedValue(actorAccount());
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    prismaMock.staffAccount.update.mockResolvedValue({});

    await expect(
      repository.confirmMasterTransfer(actorId, {
        challengeToken: 'signed-challenge',
        verificationCode: '000000',
      }),
    ).rejects.toMatchObject({
      response: {
        code: 'INVALID_MASTER_TRANSFER_CODE',
        message: 'Código inválido o expirado',
      },
    });
    expect(prismaMock.staffAccount.update).toHaveBeenCalledWith({
      where: { id: actorId },
      data: { loginVerificationAttempts: { increment: 1 } },
    });
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('invalida el desafío completo al quinto OTP incorrecto', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      purpose: 'master-role-transfer',
      actorId,
      targetAccountId: targetId,
      previousMasterRoleId: fallbackRoleId,
      nonce: 'challenge-nonce',
    });
    prismaMock.staffAccount.findUnique.mockResolvedValue({
      ...actorAccount(),
      loginVerificationAttempts: 4,
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    prismaMock.staffAccount.update.mockResolvedValue({});

    await expect(
      repository.confirmMasterTransfer(actorId, {
        challengeToken: 'signed-challenge',
        verificationCode: '000000',
      }),
    ).rejects.toMatchObject({
      response: { code: 'INVALID_MASTER_TRANSFER_CODE' },
    });
    expect(prismaMock.staffAccount.update).toHaveBeenCalledWith({
      where: { id: actorId },
      data: {
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
        loginVerificationAttempts: 5,
        loginVerificationSentAt: null,
      },
    });
  });
});
