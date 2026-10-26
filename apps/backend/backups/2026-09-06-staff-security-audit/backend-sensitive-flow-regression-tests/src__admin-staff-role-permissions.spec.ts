import 'reflect-metadata';
import { BadRequestException, NotFoundException, RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { validate } from 'class-validator';
import { Status } from 'generated/prisma/enums';
import { ReplaceStaffRolePermissionsDto } from 'src/aplication/dtos/admin/staff-administrators/staff-role-permissions.dto';
import { PrismaStaffAdministratorsRepository } from 'src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository';
import { prisma } from 'src/lib/prisma';
import { StaffAdministratorsController } from 'src/presentation/rest/admin/staff-administrators/staff-administrators.controller';
import { ADMIN_PERMISSION_KEY } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

jest.mock('src/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
    staffRole: {
      findUnique: jest.fn(),
    },
    staffModule: {
      findMany: jest.fn(),
    },
    staffPermission: {
      findMany: jest.fn(),
    },
    stafRolePermission: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
    staffAccount: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
    adminSession: {
      updateMany: jest.fn(),
    },
    account: {
      findMany: jest.fn(),
    },
    user: {
      findMany: jest.fn(),
    },
    permission: {
      findMany: jest.fn(),
    },
    adminAccess: {
      findMany: jest.fn(),
    },
  },
}));

const roleId = 'b1c9309e-8e6d-47fd-b257-f416681ee70f';
const permissionOneId = '497f6eca-6276-4993-bfeb-53cbbbba6f08';
const permissionTwoId = '6ba7b810-9dad-4d80-b46c-2a66a2d14a41';
const accountOneId = '0110f610-e840-4ad7-a117-8a652592ee25';
const accountTwoId = 'ec94fd0f-1587-4af9-a3b7-83c75ff576e3';

const role = {
  id: roleId,
  name: 'Administrador',
};

const modules = [
  {
    id: '72a0491c-846d-43a1-b472-681314bab83b',
    key: 'staff_administration',
    name: 'Administradores',
    permissions: [
      {
        id: permissionOneId,
        key: 'view_admin',
        name: 'Ver administradores',
        description: 'Permite consultar administradores',
        roles: [{ staffRoleId: roleId }],
      },
      {
        id: permissionTwoId,
        key: 'add_admin',
        name: 'Crear administradores',
        description: 'Permite crear administradores',
        roles: [],
      },
    ],
  },
  {
    id: 'e12cbed5-45fd-492d-8fe3-438866c6539f',
    key: 'permissions',
    name: 'Permisos',
    permissions: [],
  },
];

const txMock = {
  staffRole: {
    findUnique: jest.fn(),
  },
  staffModule: {
    findMany: jest.fn(),
  },
  staffPermission: {
    findMany: jest.fn(),
  },
  stafRolePermission: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
  staffAccount: {
    findMany: jest.fn(),
  },
  adminSession: {
    updateMany: jest.fn(),
  },
  account: {
    findMany: jest.fn(),
  },
  user: {
    findMany: jest.fn(),
  },
  permission: {
    findMany: jest.fn(),
  },
  adminAccess: {
    findMany: jest.fn(),
  },
};

const prismaMock = prisma as unknown as {
  $transaction: jest.Mock;
  staffRole: {
    findUnique: jest.Mock;
  };
  staffModule: {
    findMany: jest.Mock;
  };
  staffPermission: {
    findMany: jest.Mock;
  };
  stafRolePermission: {
    deleteMany: jest.Mock;
    createMany: jest.Mock;
  };
  staffAccount: {
    count: jest.Mock;
    findMany: jest.Mock;
  };
  adminSession: {
    updateMany: jest.Mock;
  };
  account: {
    findMany: jest.Mock;
  };
  user: {
    findMany: jest.Mock;
  };
  permission: {
    findMany: jest.Mock;
  };
  adminAccess: {
    findMany: jest.Mock;
  };
};

async function expectHttpError(
  promise: Promise<unknown>,
  exceptionType: typeof BadRequestException | typeof NotFoundException,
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

function expectLegacyDelegatesUntouched() {
  for (const delegate of [
    prismaMock.account,
    prismaMock.user,
    prismaMock.permission,
    prismaMock.adminAccess,
    txMock.account,
    txMock.user,
    txMock.permission,
    txMock.adminAccess,
  ]) {
    expect(delegate.findMany).not.toHaveBeenCalled();
  }
}

describe('permisos de administradores Staff administrados por rol', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock.$transaction.mockImplementation((callback: (tx: typeof txMock) => unknown) =>
      callback(txMock),
    );
    prismaMock.staffRole.findUnique.mockResolvedValue(role);
    prismaMock.staffModule.findMany.mockResolvedValue(modules);
    prismaMock.staffAccount.count.mockResolvedValue(2);
    txMock.staffRole.findUnique.mockResolvedValue(role);
    txMock.staffPermission.findMany.mockResolvedValue([
      { id: permissionOneId },
      { id: permissionTwoId },
    ]);
    txMock.stafRolePermission.deleteMany.mockResolvedValue({ count: 1 });
    txMock.stafRolePermission.createMany.mockResolvedValue({ count: 2 });
    txMock.staffAccount.findMany.mockResolvedValue([{ id: accountOneId }, { id: accountTwoId }]);
    txMock.adminSession.updateMany.mockResolvedValue({ count: 3 });
    txMock.staffModule.findMany.mockResolvedValue(modules);
  });

  it('valida una lista única de UUID v4 y permite la lista vacía', async () => {
    expect(
      await validate(
        Object.assign(new ReplaceStaffRolePermissionsDto(), {
          permissionIds: [],
        }),
      ),
    ).toEqual([]);
    expect(
      await validate(
        Object.assign(new ReplaceStaffRolePermissionsDto(), {
          permissionIds: [permissionOneId],
        }),
      ),
    ).toEqual([]);

    const duplicateErrors = await validate(
      Object.assign(new ReplaceStaffRolePermissionsDto(), {
        permissionIds: [permissionOneId, permissionOneId],
      }),
    );
    const invalidErrors = await validate(
      Object.assign(new ReplaceStaffRolePermissionsDto(), {
        permissionIds: ['no-es-uuid'],
      }),
    );

    expect(duplicateErrors.map(({ property }) => property)).toEqual(['permissionIds']);
    expect(invalidErrors.map(({ property }) => property)).toEqual(['permissionIds']);
  });

  it('agrupa el catálogo por StaffModule, marca assigned y cuenta cuentas activas', async () => {
    const repository = new PrismaStaffAdministratorsRepository();

    const result = await repository.getRolePermissions(roleId);

    expect(prismaMock.staffRole.findUnique).toHaveBeenCalledWith({
      where: { id: roleId },
      select: { id: true, name: true },
    });
    expect(prismaMock.staffModule.findMany).toHaveBeenCalledWith({
      select: {
        id: true,
        key: true,
        name: true,
        permissions: {
          select: {
            id: true,
            key: true,
            name: true,
            description: true,
            roles: {
              where: { staffRoleId: roleId },
              select: { staffRoleId: true },
            },
          },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });
    expect(prismaMock.staffAccount.count).toHaveBeenCalledWith({
      where: {
        status: Status.Active,
        staffUser: { is: { staffRoleId: roleId } },
      },
    });
    expect(result).toEqual({
      role,
      affectedActiveAccounts: 2,
      modules: [
        {
          id: modules[0].id,
          key: 'staff_administration',
          name: 'Administradores',
          permissions: [
            {
              id: permissionOneId,
              key: 'view_admin',
              name: 'Ver administradores',
              description: 'Permite consultar administradores',
              assigned: true,
            },
            {
              id: permissionTwoId,
              key: 'add_admin',
              name: 'Crear administradores',
              description: 'Permite crear administradores',
              assigned: false,
            },
          ],
        },
        {
          id: modules[1].id,
          key: 'permissions',
          name: 'Permisos',
          permissions: [],
        },
      ],
    });
    expectLegacyDelegatesUntouched();
  });

  it.each([
    ['consultar', false],
    ['reemplazar', true],
  ])('responde STAFF_ROLE_NOT_FOUND al %s un rol inexistente', async (_operation, replace) => {
    prismaMock.staffRole.findUnique.mockResolvedValue(null);
    txMock.staffRole.findUnique.mockResolvedValue(null);
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      replace
        ? repository.replaceRolePermissions(roleId, {
            permissionIds: [permissionOneId],
          })
        : repository.getRolePermissions(roleId),
      NotFoundException,
      404,
      'STAFF_ROLE_NOT_FOUND',
    );

    expect(txMock.stafRolePermission.deleteMany).not.toHaveBeenCalled();
  });

  it.each([
    ['consultar', false],
    ['reemplazar', true],
  ])('rechaza %s permisos del rol técnico exacto Suspendido', async (_operation, replace) => {
    prismaMock.staffRole.findUnique.mockResolvedValue({
      id: roleId,
      name: 'Suspendido',
    });
    txMock.staffRole.findUnique.mockResolvedValue({
      id: roleId,
      name: 'Suspendido',
    });
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      replace
        ? repository.replaceRolePermissions(roleId, {
            permissionIds: [permissionOneId],
          })
        : repository.getRolePermissions(roleId),
      BadRequestException,
      400,
      'TECHNICAL_ROLE_NOT_EDITABLE',
    );

    expect(txMock.staffPermission.findMany).not.toHaveBeenCalled();
    expect(txMock.stafRolePermission.deleteMany).not.toHaveBeenCalled();
  });

  it('valida todos los IDs antes de borrar relaciones', async () => {
    txMock.staffPermission.findMany.mockResolvedValue([{ id: permissionOneId }]);
    const repository = new PrismaStaffAdministratorsRepository();

    await expectHttpError(
      repository.replaceRolePermissions(roleId, {
        permissionIds: [permissionOneId, permissionTwoId],
      }),
      BadRequestException,
      400,
      'STAFF_PERMISSION_NOT_FOUND',
    );

    expect(txMock.stafRolePermission.deleteMany).not.toHaveBeenCalled();
    expect(txMock.stafRolePermission.createMany).not.toHaveBeenCalled();
    expect(txMock.adminSession.updateMany).not.toHaveBeenCalled();
  });

  it('reemplaza atómicamente, evita duplicados y revoca sesiones de todas las cuentas activas', async () => {
    const operationLog: string[] = [];
    txMock.staffRole.findUnique.mockImplementation(async () => {
      operationLog.push('require-role');
      return role;
    });
    txMock.staffPermission.findMany.mockImplementation(async () => {
      operationLog.push('validate-permissions');
      return [{ id: permissionOneId }, { id: permissionTwoId }];
    });
    txMock.stafRolePermission.deleteMany.mockImplementation(async () => {
      operationLog.push('delete-role-permissions');
      return { count: 1 };
    });
    txMock.stafRolePermission.createMany.mockImplementation(async () => {
      operationLog.push('create-role-permissions');
      return { count: 2 };
    });
    txMock.staffAccount.findMany.mockImplementation(async () => {
      operationLog.push('find-affected-accounts');
      return [{ id: accountOneId }, { id: accountTwoId }];
    });
    txMock.adminSession.updateMany.mockImplementation(async () => {
      operationLog.push('revoke-sessions');
      return { count: 3 };
    });
    txMock.staffModule.findMany.mockImplementation(async () => {
      operationLog.push('refresh-response');
      return modules;
    });
    const repository = new PrismaStaffAdministratorsRepository();

    const result = await repository.replaceRolePermissions(roleId, {
      permissionIds: [permissionOneId, permissionTwoId],
    });

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(operationLog).toEqual([
      'require-role',
      'validate-permissions',
      'delete-role-permissions',
      'create-role-permissions',
      'find-affected-accounts',
      'revoke-sessions',
      'refresh-response',
    ]);
    expect(txMock.stafRolePermission.deleteMany).toHaveBeenCalledWith({
      where: { staffRoleId: roleId },
    });
    expect(txMock.stafRolePermission.createMany).toHaveBeenCalledWith({
      data: [
        {
          staffRoleId: roleId,
          staffPermissionId: permissionOneId,
        },
        {
          staffRoleId: roleId,
          staffPermissionId: permissionTwoId,
        },
      ],
      skipDuplicates: true,
    });
    expect(txMock.staffAccount.findMany).toHaveBeenCalledWith({
      where: {
        status: Status.Active,
        staffUser: { is: { staffRoleId: roleId } },
      },
      select: { id: true },
    });
    expect(txMock.adminSession.updateMany).toHaveBeenCalledWith({
      where: {
        adminId: { in: [accountOneId, accountTwoId] },
        isActive: true,
      },
      data: { isActive: false },
    });
    expect(result).toEqual(
      expect.objectContaining({
        role,
        affectedActiveAccounts: 2,
      }),
    );
    expectLegacyDelegatesUntouched();
  });

  it('una lista vacía borra permisos sin ejecutar createMany', async () => {
    txMock.staffPermission.findMany.mockResolvedValue([]);
    const repository = new PrismaStaffAdministratorsRepository();

    await repository.replaceRolePermissions(roleId, {
      permissionIds: [],
    });

    expect(txMock.staffPermission.findMany).toHaveBeenCalledWith({
      where: { id: { in: [] } },
      select: { id: true },
    });
    expect(txMock.stafRolePermission.deleteMany).toHaveBeenCalledWith({
      where: { staffRoleId: roleId },
    });
    expect(txMock.stafRolePermission.createMany).not.toHaveBeenCalled();
    expect(txMock.adminSession.updateMany).toHaveBeenCalledTimes(1);
  });

  it('declara rutas y permisos exactos antes del detalle genérico', () => {
    const controllerPrototype = StaffAdministratorsController.prototype;
    const expected = [
      {
        handler: 'getRolePermissions',
        path: 'roles/:roleId/permissions',
        method: RequestMethod.GET,
        permission: 'view_permissions',
      },
      {
        handler: 'replaceRolePermissions',
        path: 'roles/:roleId/permissions',
        method: RequestMethod.PUT,
        permission: 'manage_admin_permissions',
      },
    ] as const;

    for (const { handler, path, method, permission } of expected) {
      const target = controllerPrototype[handler];
      expect(Reflect.getMetadata(PATH_METADATA, target)).toBe(path);
      expect(Reflect.getMetadata(METHOD_METADATA, target)).toBe(method);
      expect(Reflect.getMetadata(ADMIN_PERMISSION_KEY, target)).toBe(permission);
    }

    const handlers = Object.getOwnPropertyNames(controllerPrototype);
    expect(handlers.indexOf('getRolePermissions')).toBeLessThan(handlers.indexOf('findOne'));
    expect(handlers.indexOf('replaceRolePermissions')).toBeLessThan(handlers.indexOf('findOne'));
  });
});
