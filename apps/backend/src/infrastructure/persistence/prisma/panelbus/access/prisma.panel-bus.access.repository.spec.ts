// Verifica el aislamiento por empresa sin requerir una base de datos externa.
const mockPrisma = {
  companyRole: {
    findMany: jest.fn(),
    count: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    findUniqueOrThrow: jest.fn(),
  },
  companyUserSession: { updateMany: jest.fn() },
  $transaction: jest.fn(),
  companyPermission: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
  companyRolePermission: {
    findMany: jest.fn(),
    createMany: jest.fn(),
    deleteMany: jest.fn(),
  },
};
const mockAccountCompany = jest.fn();

jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('src/utils/admin-utils', () => ({ AccountCompany: mockAccountCompany }));

import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaPanelBusAccessRepository } from './prisma.panel-bus.access.repository';

describe('Roles y permisos Bus — aislamiento por empresa', () => {
  const repository = new PrismaPanelBusAccessRepository();

  beforeEach(() => {
    jest.resetAllMocks();
    mockAccountCompany.mockResolvedValue({ company: { id: 'company-a' } });
    mockPrisma.$transaction.mockImplementation((callback) => callback(mockPrisma));
  });

  it('limita roles y recuento a la empresa del usuario autenticado', async () => {
    mockPrisma.companyRole.findMany.mockResolvedValue([{ id: 'role-a' }]);
    mockPrisma.companyRole.count.mockResolvedValue(1);

    const result = await repository.roles('user-a', 2, 10);

    expect(mockAccountCompany).toHaveBeenCalledWith('user-a');
    expect(mockPrisma.companyRole.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { companyId: 'company-a' }, skip: 10, take: 10 }),
    );
    expect(mockPrisma.companyRole.count).toHaveBeenCalledWith({ where: { companyId: 'company-a' } });
    expect(result.meta.total).toBe(1);
  });

  it('muestra solo permisos globales y de la empresa autenticada', async () => {
    mockPrisma.companyPermission.findMany.mockResolvedValue([]);
    mockPrisma.companyPermission.count.mockResolvedValue(0);

    await repository.permissions('user-a', 1, 100);

    const where = { OR: [{ companyId: null }, { companyId: 'company-a' }] };
    expect(mockPrisma.companyPermission.findMany).toHaveBeenCalledWith(expect.objectContaining({ where }));
    expect(mockPrisma.companyPermission.count).toHaveBeenCalledWith({ where });
  });

  it('no permite consultar un rol por ID si no pertenece a la empresa', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue(null);

    expect(await repository.rolesforId('user-a', 'role-b')).toBeNull();
    expect(mockPrisma.companyRole.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'role-b', companyId: 'company-a' } }),
    );
  });

  it('rechaza asignar permisos a roles de otras empresas o del sistema', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue(null);

    await expect(repository.assignPermissionsToRole('user-a', {
      roleId: 'role-b', permissionIds: ['permission-global'],
    })).rejects.toThrow(NotFoundException);

    expect(mockPrisma.companyRole.findFirst).toHaveBeenCalledWith({
      where: { id: 'role-b', companyId: 'company-a', isSystem: false },
      select: { id: true },
    });
    expect(mockPrisma.companyRolePermission.createMany).not.toHaveBeenCalled();
    expect(mockPrisma.companyRolePermission.deleteMany).not.toHaveBeenCalled();
  });

  it('rechaza permisos de otra empresa, sin modificar ninguna asignación', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a' });
    mockPrisma.companyPermission.findMany.mockResolvedValue([]);

    await expect(repository.assignPermissionsToRole('user-a', {
      roleId: 'role-a', permissionIds: ['permission-b'],
    })).rejects.toThrow(BadRequestException);

    expect(mockPrisma.companyPermission.findMany).toHaveBeenCalledWith({
      where: {
        id: { in: ['permission-b'] },
        OR: [{ companyId: null }, { companyId: 'company-a' }],
      },
      select: { id: true },
    });
    expect(mockPrisma.companyRolePermission.createMany).not.toHaveBeenCalled();
    expect(mockPrisma.companyRolePermission.deleteMany).not.toHaveBeenCalled();
  });

  it('permite asignar permisos de su empresa y evita duplicados en el payload', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a' });
    mockPrisma.companyPermission.findMany.mockResolvedValue([{ id: 'permission-global' }]);
    mockPrisma.companyRolePermission.findMany.mockResolvedValue([]);
    mockPrisma.companyRolePermission.createMany.mockResolvedValue({ count: 1 });

    const result = await repository.assignPermissionsToRole('user-a', {
      roleId: 'role-a', permissionIds: ['permission-global', 'permission-global'],
    });

    expect(mockPrisma.companyRolePermission.createMany).toHaveBeenCalledWith({
      data: [{ roleId: 'role-a', permissionId: 'permission-global' }],
    });
    expect(result.assigned).toEqual(['permission-global']);
  });

  it('tampoco permite retirar permisos de un rol de otra empresa', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue(null);

    await expect(repository.removePermission('user-a', {
      roleId: 'role-b', permissionIds: ['permission-global'],
    })).rejects.toThrow(NotFoundException);
    expect(mockPrisma.companyRolePermission.deleteMany).not.toHaveBeenCalled();
  });
  it('al desactivar un rol revoca todas las sesiones activas de sus usuarios en la empresa', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a', isActive: true });
    mockPrisma.companyRole.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.companyRole.findUniqueOrThrow.mockResolvedValue({ id: 'role-a', isActive: false });

    const result = await repository.roleToggleStatus('admin-a', 'role-a');
    expect(result.role.isActive).toBe(false);
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.companyRole.updateMany).toHaveBeenCalledWith({
      where: { id: 'role-a', companyId: 'company-a', isSystem: false, isActive: true },
      data: { isActive: false },
    });
    expect(mockPrisma.companyUserSession.updateMany).toHaveBeenCalledWith({
      where: {
        isActive: true,
        companyUser: { is: { roleId: 'role-a', companyId: 'company-a' } },
      },
      data: { isActive: false },
    });
  });

  it('al reactivar un rol no revive sesiones antiguas', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a', isActive: false });
    mockPrisma.companyRole.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.companyRole.findUniqueOrThrow.mockResolvedValue({ id: 'role-a', isActive: true });
    await repository.roleToggleStatus('admin-a', 'role-a');
    expect(mockPrisma.companyUserSession.updateMany).toHaveBeenCalledWith({
      where: {
        isActive: true,
        companyUser: { is: { roleId: 'role-a', companyId: 'company-a' } },
      },
      data: { isActive: false },
    });
  });

  it('no desactiva roles de otras empresas ni roles del sistema', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue(null);
    await expect(repository.roleToggleStatus('admin-a', 'foreign-role')).rejects.toThrow(NotFoundException);
    expect(mockPrisma.companyRole.findFirst).toHaveBeenCalledWith({
      where: { id: 'foreign-role', companyId: 'company-a', isSystem: false },
    });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it('no revoca sesiones si el estado del rol cambió concurrentemente', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a', isActive: true });
    mockPrisma.companyRole.updateMany.mockResolvedValue({ count: 0 });
    await expect(repository.roleToggleStatus('admin-a', 'role-a')).rejects.toThrow(ConflictException);
    expect(mockPrisma.companyUserSession.updateMany).not.toHaveBeenCalled();
  });

  it('no permite desactivar el propio rol administrativo', async () => {
    mockAccountCompany.mockResolvedValue({ company: { id: 'company-a' }, role: { id: 'role-a' } });
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a', isActive: true });
    await expect(repository.roleToggleStatus('admin-a', 'role-a')).rejects.toThrow(BadRequestException);
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

});
