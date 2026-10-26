import 'reflect-metadata';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { compare, getRounds } from 'bcryptjs';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Prisma } from 'generated/prisma/client';
import { Status } from 'generated/prisma/enums';
import {
  ChangeStaffAdministratorRoleDto,
  CreateStaffAdministratorDto,
  UpdateStaffAdministratorDto,
} from 'src/aplication/dtos/admin/staff-administrators/staff-administrator.dto';
import { PrismaStaffAdministratorsRepository } from 'src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository';
import { prisma } from 'src/lib/prisma';
import { StaffAdministratorsController } from 'src/presentation/rest/admin/staff-administrators/staff-administrators.controller';
import { ADMIN_PERMISSION_KEY } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
    staffAccount: {
      count: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    staffRole: {
      findMany: jest.fn(),
    },
  },
}));

const txMock = {
  staffAccount: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  staffRole: {
    findUnique: jest.fn(),
  },
  staffUser: {
    update: jest.fn(),
  },
  adminSession: {
    updateMany: jest.fn(),
  },
};

const prismaMock = prisma as unknown as {
  $transaction: jest.Mock;
};

const actorId = '2b4ec944-7f60-445e-82b5-9c4c221c252b';
const targetId = '0110f610-e840-4ad7-a117-8a652592ee25';
const roleId = 'b1c9309e-8e6d-47fd-b257-f416681ee70f';
const staffUserId = 'cmf15xw7r0001p2r6zvgyc23a';

const assignableRole = {
  id: roleId,
  name: 'Operaciones',
  isActive: true,
};

const publicStaffAccount = {
  id: targetId,
  email: 'ana@example.com',
  phone: '987654321',
  status: Status.Active,
  last_login: null,
  created_at: new Date('2026-07-25T12:00:00.000Z'),
  staffUser: {
    firstName: 'Ana',
    lastName: 'Torres',
    avatar: null,
    staffRole: {
      id: roleId,
      name: 'Operaciones',
    },
  },
};

const validCreateDto = {
  firstName: 'Ana',
  lastName: 'Torres',
  email: '  ANA@Example.COM ',
  phone: '987654321',
  password: 'Password1!',
  confirmPassword: 'Password1!',
  staffRoleId: roleId,
};

const target = (status: Status = Status.Active) => ({
  id: targetId,
  status,
  staffUser: { id: staffUserId },
});

async function expectHttpError(
  promise: Promise<unknown>,
  exceptionType:
    | typeof BadRequestException
    | typeof ConflictException
    | typeof ForbiddenException
    | typeof NotFoundException,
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

describe('escrituras de administradores Staff', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock.$transaction.mockImplementation(
      (callback: (tx: typeof txMock) => unknown) => callback(txMock),
    );
    txMock.staffAccount.findUnique.mockResolvedValue(null);
    txMock.staffRole.findUnique.mockResolvedValue(assignableRole);
    txMock.staffAccount.create.mockResolvedValue(publicStaffAccount);
    txMock.staffAccount.update.mockResolvedValue(publicStaffAccount);
    txMock.staffUser.update.mockResolvedValue({ id: staffUserId });
    txMock.adminSession.updateMany.mockResolvedValue({ count: 1 });
  });

  it('valida UUID, teléfono y la política vigente de contraseña', async () => {
    const dto = Object.assign(new CreateStaffAdministratorDto(), {
      ...validCreateDto,
      email: 'ana@example.com',
      phone: '12345678',
      password: 'sin-fuerza',
      staffRoleId: 'no-es-uuid',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property).sort()).toEqual([
      'password',
      'phone',
      'staffRoleId',
    ]);
    expect(await validate(new UpdateStaffAdministratorDto())).toEqual([]);
    expect(
      await validate(
        Object.assign(new ChangeStaffAdministratorRoleDto(), {
          staffRoleId: roleId,
        }),
      ),
    ).toEqual([]);
  });

  it('rechaza null en los campos que solo admiten string u omisión', async () => {
    const createErrors = await validate(
      Object.assign(new CreateStaffAdministratorDto(), {
        ...validCreateDto,
        email: 'ana@example.com',
        phone: null,
      }),
    );
    const updateErrors = await validate(
      Object.assign(new UpdateStaffAdministratorDto(), {
        firstName: null,
        lastName: null,
        phone: null,
      }),
    );

    expect(createErrors.map(({ property }) => property)).toEqual(['phone']);
    expect(updateErrors.map(({ property }) => property).sort()).toEqual([
      'firstName',
      'lastName',
      'phone',
    ]);
  });

  it('normaliza el email antes de validarlo en el contrato HTTP', async () => {
    const dto = plainToInstance(CreateStaffAdministratorDto, validCreateDto);

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).not.toContain('email');
    expect(dto.email).toBe('ana@example.com');
  });

  it('crea en una transacción, normaliza email y no devuelve password ni hash', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    const result = await repository.create(validCreateDto);

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(txMock.staffAccount.findUnique).toHaveBeenCalledWith({
      where: { email: 'ana@example.com' },
      select: { id: true },
    });
    const createData = txMock.staffAccount.create.mock.calls[0][0].data;
    expect(createData.email).toBe('ana@example.com');
    expect(createData.status).toBe(Status.Active);
    expect(createData.staffUser.create).toEqual({
      firstName: 'Ana',
      lastName: 'Torres',
      staffRole: { connect: { id: roleId } },
    });
    expect(await compare('Password1!', createData.password)).toBe(true);
    expect(getRounds(createData.password)).toBe(10);
    expect(txMock.staffAccount.create.mock.calls[0][0].select).toEqual({
      id: true,
      email: true,
      phone: true,
      status: true,
      last_login: true,
      created_at: true,
      staffUser: {
        select: {
          firstName: true,
          lastName: true,
          avatar: true,
          staffRole: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    });
    expect(
      JSON.stringify(txMock.staffAccount.create.mock.calls[0][0].select),
    ).not.toMatch(
      /password|loginVerification|lockUntil|remember_token|token/i,
    );
    expect(result).toEqual({
      id: targetId,
      firstName: 'Ana',
      lastName: 'Torres',
      email: 'ana@example.com',
      phone: '987654321',
      avatar: null,
      status: Status.Active,
      role: { id: roleId, name: 'Operaciones' },
      lastLogin: null,
      createdAt: '2026-07-25T12:00:00.000Z',
    });
    expect(JSON.stringify(result)).not.toMatch(/password|hash/i);
  });

  it('responde STAFF_EMAIL_ALREADY_EXISTS para email normalizado duplicado', async () => {
    txMock.staffAccount.findUnique.mockResolvedValue({ id: targetId });
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.create(validCreateDto),
      ConflictException,
      409,
      'STAFF_EMAIL_ALREADY_EXISTS',
    );

    expect(txMock.staffAccount.create).not.toHaveBeenCalled();
  });

  it('traduce P2002 de create aunque la preconsulta no detecte la carrera', async () => {
    txMock.staffAccount.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.8.0',
        meta: { modelName: 'StaffAccount', target: ['email'] },
      }),
    );
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.create(validCreateDto),
      ConflictException,
      409,
      'STAFF_EMAIL_ALREADY_EXISTS',
    );

    expect(txMock.staffAccount.findUnique).toHaveBeenCalledWith({
      where: { email: 'ana@example.com' },
      select: { id: true },
    });
    expect(txMock.staffAccount.create).toHaveBeenCalledTimes(1);
  });

  it('responde PASSWORD_CONFIRMATION_MISMATCH antes de abrir transacción', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.create({
        ...validCreateDto,
        confirmPassword: 'OtraPassword1!',
      }),
      BadRequestException,
      400,
      'PASSWORD_CONFIRMATION_MISMATCH',
    );

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it.each([
    ['inexistente', null, NotFoundException, 404, 'STAFF_ROLE_NOT_FOUND'],
    [
      'inactivo',
      { ...assignableRole, isActive: false },
      NotFoundException,
      404,
      'STAFF_ROLE_NOT_FOUND',
    ],
    [
      'Suspendido',
      { ...assignableRole, name: 'Suspendido' },
      BadRequestException,
      400,
      'TECHNICAL_ROLE_NOT_ASSIGNABLE',
    ],
    [
      'Administrador',
      { ...assignableRole, name: 'Administrador' },
      BadRequestException,
      400,
      'MASTER_ROLE_TRANSFER_REQUIRED',
    ],
  ])(
    'rechaza rol %s con código estable',
    async (_case, role, exceptionType, status, code) => {
      txMock.staffRole.findUnique.mockResolvedValue(role);
      const repository = new PrismaStaffAdministratorsRepository();

      await expectHttpError(
        repository.create(validCreateDto),
        exceptionType,
        status,
        code,
      );

      expect(txMock.staffAccount.create).not.toHaveBeenCalled();
    },
  );

  it('actualiza solo nombre, apellido y teléfono de un target no Deleted', async () => {
    txMock.staffAccount.findUnique.mockResolvedValue(target(Status.Suspended));
    txMock.staffAccount.update.mockResolvedValue({
      ...publicStaffAccount,
      phone: '999888777',
      status: Status.Suspended,
      staffUser: {
        ...publicStaffAccount.staffUser,
        firstName: 'Elena',
        lastName: 'Rojas',
      },
    });
    const repository = new PrismaStaffAdministratorsRepository();

    const result = await repository.update(targetId, {
      firstName: 'Elena',
      lastName: 'Rojas',
      phone: '999888777',
    });

    expect(txMock.staffUser.update).toHaveBeenCalledWith({
      where: { id: staffUserId },
      data: { firstName: 'Elena', lastName: 'Rojas' },
    });
    expect(txMock.staffAccount.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: targetId },
        data: { phone: '999888777' },
      }),
    );
    expect(result).toEqual(
      expect.objectContaining({
        id: targetId,
        firstName: 'Elena',
        lastName: 'Rojas',
        phone: '999888777',
      }),
    );
    expect(
      JSON.stringify(txMock.staffAccount.update.mock.calls[0][0].data),
    ).not.toMatch(/email|password|status/i);
  });

  it('impide actualizar una cuenta Deleted', async () => {
    txMock.staffAccount.findUnique.mockResolvedValue(target(Status.Deleted));
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.update(targetId, { firstName: 'Elena' }),
      BadRequestException,
      400,
      'INVALID_STATUS_TRANSITION',
    );

    expect(txMock.staffUser.update).not.toHaveBeenCalled();
    expect(txMock.staffAccount.update).not.toHaveBeenCalled();
  });

  it('permite cambiar rol únicamente a una cuenta Active', async () => {
    txMock.staffAccount.findUnique.mockResolvedValue(target(Status.Suspended));
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.changeRole(actorId, targetId, { staffRoleId: roleId }),
      BadRequestException,
      400,
      'INVALID_STATUS_TRANSITION',
    );

    expect(txMock.staffUser.update).not.toHaveBeenCalled();
    expect(txMock.adminSession.updateMany).not.toHaveBeenCalled();
  });

  it('bloquea el auto-cambio de rol', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.changeRole(targetId, targetId, { staffRoleId: roleId }),
      ForbiddenException,
      403,
      'SELF_ADMIN_ACTION_FORBIDDEN',
    );

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('cambia rol y revoca todas las AdminSession activas en una transacción', async () => {
    txMock.staffAccount.findUnique.mockResolvedValue(target());
    const repository = new PrismaStaffAdministratorsRepository();

    const result = await repository.changeRole(actorId, targetId, {
      staffRoleId: roleId,
    });

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(txMock.staffUser.update).toHaveBeenCalledWith({
      where: { id: staffUserId },
      data: { staffRoleId: roleId },
    });
    expect(txMock.adminSession.updateMany).toHaveBeenCalledWith({
      where: { adminId: targetId, isActive: true },
      data: { isActive: false },
    });
    expect(result).toEqual({
      id: targetId,
      role: { id: roleId, name: 'Operaciones' },
    });
  });

  it('declara metadata add_admin, update_admin y change_admin_role', () => {
    const expected = {
      create: 'add_admin',
      update: 'update_admin',
      changeRole: 'change_admin_role',
    } as const;

    for (const [handlerName, permission] of Object.entries(expected)) {
      expect(
        Reflect.getMetadata(
          ADMIN_PERMISSION_KEY,
          StaffAdministratorsController.prototype[
            handlerName as keyof typeof expected
          ],
        ),
      ).toBe(permission);
    }
  });
});
