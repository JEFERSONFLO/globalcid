import 'reflect-metadata';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { validate } from 'class-validator';
import { Status } from 'generated/prisma/enums';
import { ReactivateStaffAdministratorDto } from 'src/aplication/dtos/admin/staff-administrators/staff-administrator.dto';
import { PrismaStaffAdministratorsRepository } from 'src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository';
import { prisma } from 'src/lib/prisma';
import { StaffAdministratorsController } from 'src/presentation/rest/admin/staff-administrators/staff-administrators.controller';
import { ADMIN_PERMISSION_KEY } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
  },
}));

const prismaMock = prisma as unknown as {
  $transaction: jest.Mock;
};

const actorId = '2b4ec944-7f60-445e-82b5-9c4c221c252b';
const targetId = '0110f610-e840-4ad7-a117-8a652592ee25';
const staffUserId = 'cmf15xw7r0001p2r6zvgyc23a';
const oldRoleId = '28bb507d-61c0-4908-b018-f186772804ee';
const newRoleId = 'b1c9309e-8e6d-47fd-b257-f416681ee70f';
const suspendedRoleId = 'd540957b-725a-4935-985f-c0328416a974';

const roles = [
  { id: oldRoleId, name: 'Operador', isActive: true },
  { id: newRoleId, name: 'Operaciones', isActive: true },
  { id: suspendedRoleId, name: 'Suspendido', isActive: true },
];

interface LifecycleState {
  account: { id: string; status: Status } | null;
  staffUser: { id: string; staffRoleId: string } | null;
  sessions: Array<{ id: string; adminId: string; isActive: boolean }>;
}

let state: LifecycleState;
let operationLog: string[];

const txMock = {
  staffAccount: {
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
  },
  staffRole: {
    findUnique: jest.fn(),
  },
  staffUser: {
    update: jest.fn(),
    delete: jest.fn(),
  },
  adminSession: {
    updateMany: jest.fn(),
  },
};

function resetState(status: Status = Status.Active): void {
  state = {
    account: { id: targetId, status },
    staffUser: { id: staffUserId, staffRoleId: oldRoleId },
    sessions: [
      { id: 'session-1', adminId: targetId, isActive: true },
      { id: 'session-2', adminId: targetId, isActive: true },
      { id: 'session-3', adminId: actorId, isActive: true },
    ],
  };
  operationLog = [];
}

function targetRecord() {
  if (!state.account) {
    return null;
  }

  return {
    ...state.account,
    staffUser: state.staffUser ? { id: state.staffUser.id } : null,
  };
}

async function expectHttpError(
  promise: Promise<unknown>,
  exceptionType: typeof BadRequestException | typeof ForbiddenException | typeof NotFoundException,
  status: number,
  message: string,
) {
  try {
    await promise;
    throw new Error('La operación debió fallar');
  } catch (error) {
    expect(error).toBeInstanceOf(exceptionType);
    expect((error as BadRequestException).getStatus()).toBe(status);
    expect((error as BadRequestException).getResponse()).toEqual(
      expect.objectContaining({ message }),
    );
  }
}

describe('ciclo de vida de administradores Staff', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetState();

    prismaMock.$transaction.mockImplementation(
      async (callback: (tx: typeof txMock) => Promise<unknown>) => {
        const snapshot = structuredClone(state);
        try {
          return await callback(txMock);
        } catch (error) {
          state = snapshot;
          throw error;
        }
      },
    );

    txMock.staffAccount.findUnique.mockImplementation(async () => {
      operationLog.push('resolve-target');
      return targetRecord();
    });
    txMock.staffRole.findUnique.mockImplementation(
      async ({ where }: { where: { id?: string; name?: string } }) => {
        operationLog.push(
          where.name === 'Suspendido' ? 'resolve-suspended-role' : 'resolve-assignable-role',
        );
        return (
          roles.find(
            role =>
              (where.id !== undefined && role.id === where.id) ||
              (where.name !== undefined && role.name === where.name),
          ) ?? null
        );
      },
    );
    txMock.staffAccount.update.mockImplementation(
      async ({ where, data }: { where: { id: string }; data: { status: Status } }) => {
        operationLog.push('update-status');
        if (!state.account || state.account.id !== where.id) {
          throw new Error('STAFF_ACCOUNT_UPDATE_TARGET_MISMATCH');
        }
        state.account.status = data.status;
        return state.account;
      },
    );
    txMock.staffAccount.updateMany.mockImplementation(
      async ({
        where,
        data,
      }: {
        where: {
          id: string;
          status: Status | { in: Status[] };
        };
        data: { status: Status };
      }) => {
        operationLog.push('update-status');
        const allowedStatuses = typeof where.status === 'string' ? [where.status] : where.status.in;
        if (
          !state.account ||
          state.account.id !== where.id ||
          !allowedStatuses.includes(state.account.status)
        ) {
          return { count: 0 };
        }
        state.account.status = data.status;
        return { count: 1 };
      },
    );
    txMock.staffUser.update.mockImplementation(
      async ({ where, data }: { where: { id: string }; data: { staffRoleId: string } }) => {
        operationLog.push('update-role');
        if (!state.staffUser || state.staffUser.id !== where.id) {
          throw new Error('STAFF_USER_UPDATE_TARGET_MISMATCH');
        }
        state.staffUser.staffRoleId = data.staffRoleId;
        return state.staffUser;
      },
    );
    txMock.adminSession.updateMany.mockImplementation(
      async ({
        where,
        data,
      }: {
        where: { adminId: string; isActive: boolean };
        data: { isActive: boolean };
      }) => {
        operationLog.push('revoke-sessions');
        let count = 0;
        for (const session of state.sessions) {
          if (session.adminId === where.adminId && session.isActive === where.isActive) {
            session.isActive = data.isActive;
            count += 1;
          }
        }
        return { count };
      },
    );
  });

  it('suspende, asigna Suspendido y revoca todas las sesiones en una transacción', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    const result = await repository.suspend(actorId, targetId);

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(operationLog).toEqual([
      'resolve-target',
      'resolve-suspended-role',
      'update-status',
      'update-role',
      'revoke-sessions',
    ]);
    expect(txMock.staffRole.findUnique).toHaveBeenCalledWith({
      where: { name: 'Suspendido' },
      select: { id: true, name: true },
    });
    expect(txMock.staffAccount.updateMany).toHaveBeenCalledWith({
      where: { id: targetId, status: Status.Active },
      data: { status: Status.Suspended },
    });
    expect(txMock.staffAccount.update).not.toHaveBeenCalled();
    expect(txMock.staffUser.update).toHaveBeenCalledWith({
      where: { id: staffUserId },
      data: { staffRoleId: suspendedRoleId },
    });
    expect(txMock.adminSession.updateMany).toHaveBeenCalledWith({
      where: { adminId: targetId, isActive: true },
      data: { isActive: false },
    });
    expect(state.account?.status).toBe(Status.Suspended);
    expect(state.staffUser?.staffRoleId).toBe(suspendedRoleId);
    expect(
      state.sessions.filter(session => session.adminId === targetId && session.isActive),
    ).toEqual([]);
    expect(state.sessions.find(session => session.adminId === actorId)?.isActive).toBe(true);
    expect(result).toEqual({ id: targetId, status: Status.Suspended });
  });

  it('elimina lógicamente sin borrar StaffAccount ni StaffUser', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    for (const initialStatus of [Status.Active, Status.Suspended]) {
      resetState(initialStatus);
      txMock.staffAccount.updateMany.mockClear();
      txMock.staffUser.update.mockClear();
      txMock.adminSession.updateMany.mockClear();

      const result = await repository.delete(actorId, targetId);

      expect(txMock.staffAccount.updateMany).toHaveBeenCalledWith({
        where: {
          id: targetId,
          status: { in: [Status.Active, Status.Suspended] },
        },
        data: { status: Status.Deleted },
      });
      expect(txMock.staffUser.update).toHaveBeenCalledWith({
        where: { id: staffUserId },
        data: { staffRoleId: suspendedRoleId },
      });
      expect(txMock.adminSession.updateMany).toHaveBeenCalledWith({
        where: { adminId: targetId, isActive: true },
        data: { isActive: false },
      });
      expect(state.account).toEqual({
        id: targetId,
        status: Status.Deleted,
      });
      expect(state.staffUser).toEqual({
        id: staffUserId,
        staffRoleId: suspendedRoleId,
      });
      expect(txMock.staffAccount.delete).not.toHaveBeenCalled();
      expect(txMock.staffUser.delete).not.toHaveBeenCalled();
      expect(result).toEqual({ id: targetId, status: Status.Deleted });
    }
  });

  it('bloquea suspender y eliminar la cuenta propia', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.suspend(targetId, targetId),
      ForbiddenException,
      403,
      'SELF_ADMIN_ACTION_FORBIDDEN',
    );
    await expectHttpError(
      repository.delete(targetId, targetId),
      ForbiddenException,
      403,
      'SELF_ADMIN_ACTION_FORBIDDEN',
    );

    expect(state.account?.status).toBe(Status.Active);
    expect(state.staffUser?.staffRoleId).toBe(oldRoleId);
    expect(state.sessions.every(({ isActive }) => isActive)).toBe(true);
  });

  it('reactiva solo con un rol activo explícito', async () => {
    resetState(Status.Suspended);
    const repository = new PrismaStaffAdministratorsRepository();
    const validDto = Object.assign(new ReactivateStaffAdministratorDto(), {
      staffRoleId: newRoleId,
    });

    expect(await validate(validDto)).toEqual([]);
    expect(
      (await validate(new ReactivateStaffAdministratorDto())).map(({ property }) => property),
    ).toEqual(['staffRoleId']);
    expect(
      (
        await validate(
          Object.assign(new ReactivateStaffAdministratorDto(), {
            staffRoleId: 'no-es-uuid',
          }),
        )
      ).map(({ property }) => property),
    ).toEqual(['staffRoleId']);

    const result = await repository.reactivate(targetId, validDto);

    expect(txMock.staffAccount.updateMany).toHaveBeenCalledWith({
      where: {
        id: targetId,
        status: { in: [Status.Suspended, Status.Deleted] },
      },
      data: { status: Status.Active },
    });
    expect(txMock.staffAccount.update).not.toHaveBeenCalled();
    expect(txMock.staffUser.update).toHaveBeenCalledWith({
      where: { id: staffUserId },
      data: { staffRoleId: newRoleId },
    });
    expect(state.account?.status).toBe(Status.Active);
    expect(state.staffUser?.staffRoleId).toBe(newRoleId);
    expect(txMock.adminSession.updateMany).not.toHaveBeenCalled();
    expect(result).toEqual({
      id: targetId,
      status: Status.Active,
      role: { id: newRoleId, name: 'Operaciones' },
    });

    for (const [role, exceptionType, status, code] of [
      [
        { id: newRoleId, name: 'Operaciones', isActive: false },
        NotFoundException,
        404,
        'STAFF_ROLE_NOT_FOUND',
      ],
      [null, NotFoundException, 404, 'STAFF_ROLE_NOT_FOUND'],
      [
        { id: suspendedRoleId, name: 'Suspendido', isActive: true },
        BadRequestException,
        400,
        'TECHNICAL_ROLE_NOT_ASSIGNABLE',
      ],
    ] as const) {
      resetState(Status.Suspended);
      txMock.staffRole.findUnique.mockResolvedValueOnce(role);

      await expectHttpError(
        repository.reactivate(targetId, { staffRoleId: role?.id ?? newRoleId }),
        exceptionType,
        status,
        code,
      );
      expect(state.account?.status).toBe(Status.Suspended);
      expect(state.staffUser?.staffRoleId).toBe(oldRoleId);
    }
  });

  it('no restaura el rol anterior', async () => {
    resetState(Status.Deleted);
    const repository = new PrismaStaffAdministratorsRepository();

    await repository.reactivate(targetId, { staffRoleId: newRoleId });

    expect(oldRoleId).not.toBe(newRoleId);
    expect(state.staffUser?.staffRoleId).toBe(newRoleId);
    expect(state.staffUser?.staffRoleId).not.toBe(oldRoleId);
  });

  it('rechaza transiciones incompatibles con INVALID_STATUS_TRANSITION', async () => {
    const repository = new PrismaStaffAdministratorsRepository();
    const incompatibleTransitions = [
      {
        status: Status.Suspended,
        run: () => repository.suspend(actorId, targetId),
      },
      {
        status: Status.Deleted,
        run: () => repository.suspend(actorId, targetId),
      },
      {
        status: Status.Deleted,
        run: () => repository.delete(actorId, targetId),
      },
      {
        status: Status.Active,
        run: () => repository.reactivate(targetId, { staffRoleId: newRoleId }),
      },
    ];

    for (const transition of incompatibleTransitions) {
      resetState(transition.status);
      await expectHttpError(
        transition.run(),
        BadRequestException,
        400,
        'INVALID_STATUS_TRANSITION',
      );
      expect(state.account?.status).toBe(transition.status);
      expect(state.staffUser?.staffRoleId).toBe(oldRoleId);
    }

    state.account = null;
    await expectHttpError(
      repository.suspend(actorId, targetId),
      NotFoundException,
      404,
      'STAFF_ADMIN_NOT_FOUND',
    );
  });

  it('un fallo intermedio revierte estado, rol y sesiones', async () => {
    const repository = new PrismaStaffAdministratorsRepository();
    const initialState = structuredClone(state);
    txMock.adminSession.updateMany.mockImplementationOnce(async () => {
      operationLog.push('revoke-sessions');
      for (const session of state.sessions) {
        if (session.adminId === targetId) {
          session.isActive = false;
        }
      }
      throw new Error('SESSION_REVOCATION_FAILED');
    });

    await expect(repository.suspend(actorId, targetId)).rejects.toThrow(
      'SESSION_REVOCATION_FAILED',
    );

    expect(state).toEqual(initialState);
    expect(operationLog).toEqual([
      'resolve-target',
      'resolve-suspended-role',
      'update-status',
      'update-role',
      'revoke-sessions',
    ]);
  });

  it.each([
    {
      transition: 'suspender',
      status: Status.Active,
      run: (repository: PrismaStaffAdministratorsRepository) =>
        repository.suspend(actorId, targetId),
    },
    {
      transition: 'eliminar',
      status: Status.Suspended,
      run: (repository: PrismaStaffAdministratorsRepository) =>
        repository.delete(actorId, targetId),
    },
    {
      transition: 'reactivar',
      status: Status.Deleted,
      run: (repository: PrismaStaffAdministratorsRepository) =>
        repository.reactivate(targetId, { staffRoleId: newRoleId }),
    },
  ])(
    'rechaza una carrera al $transition antes de cambiar rol o sesiones',
    async ({ status, run }) => {
      resetState(status);
      const repository = new PrismaStaffAdministratorsRepository();
      const initialState = structuredClone(state);
      txMock.staffAccount.updateMany.mockResolvedValueOnce({ count: 0 });

      await expectHttpError(run(repository), BadRequestException, 400, 'INVALID_STATUS_TRANSITION');

      expect(state).toEqual(initialState);
      expect(txMock.staffUser.update).not.toHaveBeenCalled();
      expect(txMock.adminSession.updateMany).not.toHaveBeenCalled();
    },
  );

  it('declara metadata suspend_admin, delete_admin y reactivate_admin', () => {
    const expected = {
      suspend: 'suspend_admin',
      delete: 'delete_admin',
      reactivate: 'reactivate_admin',
    } as const;

    for (const [handlerName, permission] of Object.entries(expected)) {
      expect(
        Reflect.getMetadata(
          ADMIN_PERMISSION_KEY,
          (StaffAdministratorsController.prototype as unknown as Record<string, object>)[
            handlerName
          ],
        ),
      ).toBe(permission);
    }
  });
});
