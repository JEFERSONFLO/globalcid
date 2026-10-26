import 'reflect-metadata';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaStaffRolesRepository } from 'src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository';
import { prisma } from 'src/lib/prisma';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
  },
}));

const prismaMock = prisma as unknown as {
  $transaction: jest.Mock;
};

const roleId = '65020bd4-1fc2-41aa-849f-f396eebdb712';
const permissionId = 'b1dc17cc-e942-4974-9b10-945c3e31ebdc';
const now = new Date('2026-07-25T12:00:00.000Z');

const customRole = {
  id: roleId,
  name: 'Operaciones',
  description: 'Gestiona la operación diaria.',
  isActive: true,
  createdAt: now,
  updatedAt: now,
  _count: { permissions: 1, users: 0 },
  permissions: [],
};

function transactionWith(overrides: Record<string, unknown> = {}) {
  const tx = {
    staffRole: {
      findUnique: jest.fn().mockResolvedValue(customRole),
      create: jest.fn().mockResolvedValue({ id: roleId }),
      update: jest.fn().mockResolvedValue({ id: roleId }),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    staffPermission: {
      count: jest.fn().mockResolvedValue(1),
    },
    ...overrides,
  };
  prismaMock.$transaction.mockImplementation(async (callback: (client: any) => unknown) =>
    callback(tx),
  );
  return tx;
}

describe('escrituras de roles Staff personalizados', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each(['Administrador', ' administrador ', 'SUSPENDIDO', ' suspendido  '])(
    'rechaza el nombre protegido "%s"',
    async (name) => {
      const repository = new PrismaStaffRolesRepository();

      await expect(
        repository.create({
          name,
          description: null,
          permissionIds: [],
        }),
      ).rejects.toMatchObject({
        response: {
          statusCode: 400,
          error: 'Bad Request',
          message: 'PROTECTED_ROLE_NAME',
        },
      });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    },
  );

  it('crea el rol y sus permisos iniciales en una transacción', async () => {
    const tx = transactionWith();
    const repository = new PrismaStaffRolesRepository();

    const result = await repository.create({
      name: '  Operaciones  ',
      description: '  Gestiona la operación diaria.  ',
      permissionIds: [permissionId],
    });

    expect(tx.staffRole.create).toHaveBeenCalledWith({
      data: {
        name: 'Operaciones',
        description: 'Gestiona la operación diaria.',
        isActive: true,
        permissions: {
          createMany: {
            data: [{ staffPermissionId: permissionId }],
          },
        },
      },
      select: { id: true },
    });
    expect(result.name).toBe('Operaciones');
  });

  it('rechaza permisos iniciales inexistentes', async () => {
    transactionWith({
      staffPermission: {
        count: jest.fn().mockResolvedValue(0),
      },
    });
    const repository = new PrismaStaffRolesRepository();

    await expect(
      repository.create({
        name: 'Operaciones',
        description: null,
        permissionIds: [permissionId],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('traduce una colisión de nombre a STAFF_ROLE_NAME_EXISTS', async () => {
    const tx = transactionWith();
    tx.staffRole.create.mockRejectedValue({ code: 'P2002' });
    const repository = new PrismaStaffRolesRepository();

    await expect(
      repository.create({
        name: 'Operaciones',
        description: null,
        permissionIds: [],
      }),
    ).rejects.toMatchObject({
      response: {
        statusCode: 409,
        error: 'Conflict',
        message: 'STAFF_ROLE_NAME_EXISTS',
      },
    });
  });

  it('impide editar Administrador y Suspendido', async () => {
    const tx = transactionWith();
    tx.staffRole.findUnique.mockResolvedValue({
      ...customRole,
      name: 'Administrador',
    });
    const repository = new PrismaStaffRolesRepository();

    await expect(
      repository.update(roleId, { name: 'Otro nombre' }),
    ).rejects.toMatchObject({
      response: {
        statusCode: 400,
        error: 'Bad Request',
        message: 'PROTECTED_ROLE',
      },
    });
  });

  it('impide desactivar un rol con usuarios asignados', async () => {
    const tx = transactionWith();
    tx.staffRole.findUnique.mockResolvedValue({
      ...customRole,
      _count: { permissions: 1, users: 2 },
    });
    const repository = new PrismaStaffRolesRepository();

    await expect(repository.deactivate(roleId)).rejects.toMatchObject({
      response: {
        statusCode: 409,
        error: 'Conflict',
        message: 'STAFF_ROLE_HAS_USERS',
      },
    });
    expect(tx.staffRole.updateMany).not.toHaveBeenCalled();
  });

  it('desactiva mediante compare-and-set para impedir carreras', async () => {
    const tx = transactionWith();
    tx.staffRole.findUnique
      .mockResolvedValueOnce(customRole)
      .mockResolvedValueOnce({ ...customRole, isActive: false });
    const repository = new PrismaStaffRolesRepository();

    const result = await repository.deactivate(roleId);

    expect(tx.staffRole.updateMany).toHaveBeenCalledWith({
      where: {
        id: roleId,
        isActive: true,
        users: { none: {} },
      },
      data: { isActive: false },
    });
    expect(result.isActive).toBe(false);
  });

  it('activa mediante compare-and-set', async () => {
    const tx = transactionWith();
    tx.staffRole.findUnique
      .mockResolvedValueOnce({ ...customRole, isActive: false })
      .mockResolvedValueOnce(customRole);
    const repository = new PrismaStaffRolesRepository();

    const result = await repository.activate(roleId);

    expect(tx.staffRole.updateMany).toHaveBeenCalledWith({
      where: { id: roleId, isActive: false },
      data: { isActive: true },
    });
    expect(result.isActive).toBe(true);
  });

  it('responde conflicto si cambia el estado durante la operación', async () => {
    const tx = transactionWith();
    tx.staffRole.updateMany.mockResolvedValue({ count: 0 });
    const repository = new PrismaStaffRolesRepository();

    await expect(repository.deactivate(roleId)).rejects.toMatchObject({
      response: {
        statusCode: 409,
        error: 'Conflict',
        message: 'STAFF_ROLE_STATE_CONFLICT',
      },
    });
  });

  it('responde STAFF_ROLE_NOT_FOUND antes de editar', async () => {
    const tx = transactionWith();
    tx.staffRole.findUnique.mockResolvedValue(null);
    const repository = new PrismaStaffRolesRepository();

    await expect(repository.update(roleId, { description: null }))
      .rejects.toBeInstanceOf(NotFoundException);
  });
});
