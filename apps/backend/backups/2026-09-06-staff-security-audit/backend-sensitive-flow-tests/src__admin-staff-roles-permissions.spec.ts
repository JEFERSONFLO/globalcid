import 'reflect-metadata';
import { BadRequestException } from '@nestjs/common';
import { PrismaStaffRolesRepository } from 'src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository';
import { prisma } from 'src/lib/prisma';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
  },
}));

const prismaMock = prisma as unknown as { $transaction: jest.Mock };
const roleId = '65020bd4-1fc2-41aa-849f-f396eebdb712';
const permissionId = 'b1dc17cc-e942-4974-9b10-945c3e31ebdc';
const now = new Date('2026-07-25T12:00:00.000Z');

function role(name = 'Operaciones') {
  return {
    id: roleId,
    name,
    description: 'Gestiona operaciones.',
    isActive: true,
    createdAt: now,
    updatedAt: now,
    _count: { permissions: 1, users: 2 },
    permissions: [],
  };
}

function transactionForPermissions(name = 'Operaciones') {
  const tx = {
    staffRole: {
      findUnique: jest.fn()
        .mockResolvedValueOnce(role(name))
        .mockResolvedValueOnce(role(name)),
    },
    staffPermission: {
      count: jest.fn().mockResolvedValue(1),
    },
    stafRolePermission: {
      deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      createMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    staffAccount: {
      count: jest.fn().mockResolvedValue(2),
    },
    staffSession: {
      updateMany: jest.fn().mockResolvedValue({ count: 3 }),
    },
  };
  prismaMock.$transaction.mockImplementation(async (callback: (client: any) => unknown) =>
    callback(tx),
  );
  return tx;
}

describe('permisos de roles Staff personalizados', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('reemplaza permisos y revoca las sesiones canónicas afectadas', async () => {
    const tx = transactionForPermissions();
    const repository = new PrismaStaffRolesRepository();

    const result = await repository.replacePermissions(roleId, {
      permissionIds: [permissionId],
    });

    expect(tx.stafRolePermission.deleteMany).toHaveBeenCalledWith({
      where: { staffRoleId: roleId },
    });
    expect(tx.stafRolePermission.createMany).toHaveBeenCalledWith({
      data: [{ staffRoleId: roleId, staffPermissionId: permissionId }],
    });
    expect(tx.staffSession.updateMany).toHaveBeenCalledWith({
      where: {
        is_active: true,
        account: {
          staffUser: {
            is: { staffRoleId: roleId },
          },
        },
      },
      data: { is_active: false },
    });
    expect(result).toEqual({
      role: expect.objectContaining({ id: roleId, name: 'Operaciones' }),
      affectedAccounts: 2,
      revokedSessions: 3,
    });
  });

  it.each(['Administrador', 'Suspendido'])(
    'rechaza modificar permisos de %s',
    async (name) => {
      transactionForPermissions(name);
      const repository = new PrismaStaffRolesRepository();

      await expect(
        repository.replacePermissions(roleId, { permissionIds: [] }),
      ).rejects.toMatchObject({
        response: {
          statusCode: 400,
          error: 'Bad Request',
          message: 'PROTECTED_ROLE',
        },
      });
    },
  );

  it('rechaza identificadores repetidos aunque se omita la validación HTTP', async () => {
    transactionForPermissions();
    const repository = new PrismaStaffRolesRepository();

    await expect(
      repository.replacePermissions(roleId, {
        permissionIds: [permissionId, permissionId],
      }),
    ).rejects.toMatchObject({
      response: {
        statusCode: 400,
        error: 'Bad Request',
        message: 'DUPLICATE_STAFF_PERMISSION',
      },
    });
  });

  it('rechaza permisos inexistentes antes de borrar relaciones', async () => {
    const tx = transactionForPermissions();
    tx.staffPermission.count.mockResolvedValue(0);
    const repository = new PrismaStaffRolesRepository();

    await expect(
      repository.replacePermissions(roleId, {
        permissionIds: [permissionId],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(tx.stafRolePermission.deleteMany).not.toHaveBeenCalled();
  });

  it('permite dejar un rol personalizado sin permisos', async () => {
    const tx = transactionForPermissions();
    const repository = new PrismaStaffRolesRepository();

    await repository.replacePermissions(roleId, { permissionIds: [] });

    expect(tx.stafRolePermission.deleteMany).toHaveBeenCalled();
    expect(tx.stafRolePermission.createMany).not.toHaveBeenCalled();
    expect(tx.staffSession.updateMany).toHaveBeenCalled();
  });
});
