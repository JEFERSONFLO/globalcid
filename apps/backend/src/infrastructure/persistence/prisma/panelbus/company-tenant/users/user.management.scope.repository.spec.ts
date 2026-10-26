const mockPrisma = {
  companyUser: {
    findFirst: jest.fn(), findMany: jest.fn(), count: jest.fn(), updateMany: jest.fn(),
  },
  companyUserSession: { updateMany: jest.fn() },
  $transaction: jest.fn(),
};
const mockAccountCompany = jest.fn();
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('src/utils/admin-utils', () => ({ AccountCompany: mockAccountCompany }));

import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaUserManagementRepository } from './user.management.repository';

const repo = new PrismaUserManagementRepository();

describe('Usuarios Bus — listado y edición aislados por empresa', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockAccountCompany.mockResolvedValue({ company: { id: 'company-a' }, role: { name: 'ADMIN' } });
    mockPrisma.companyUser.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.$transaction.mockImplementation((callback) => callback(mockPrisma));
  });

  it('lista y cuenta solo usuarios de la empresa autenticada', async () => {
    mockPrisma.companyUser.findMany.mockResolvedValue([]);
    mockPrisma.companyUser.count.mockResolvedValue(0);
    await repo.adminAll('admin-a', 2, 10);
    const query = mockPrisma.companyUser.findMany.mock.calls[0][0];
    expect(query.where).toEqual({ companyId: 'company-a', NOT: { id: 'admin-a' } });
    expect(query.skip).toBe(10);
    expect(query.take).toBe(10);
    expect(query.orderBy).toEqual([{ first_name: 'asc' }, { id: 'asc' }]);
    expect(query.select).not.toHaveProperty('password');
    expect(mockPrisma.companyUser.count).toHaveBeenCalledWith({ where: query.where });
  });

  it('rechaza paginación inválida antes de consultar Prisma', async () => {
    await expect(repo.adminAll('admin-a', 0, 10)).rejects.toThrow(BadRequestException);
    await expect(repo.adminAll('admin-a', 1, 1000)).rejects.toThrow(BadRequestException);
    await expect(repo.adminAll('admin-a', NaN, 10)).rejects.toThrow(BadRequestException);
    expect(mockPrisma.companyUser.findMany).not.toHaveBeenCalled();
  });

  it('actualiza únicamente los campos admitidos dentro de la empresa', async () => {
    const result = await repo.update('admin-a', 'user-b', {
      first_name: ' Ana ', email: ' ANA@EJEMPLO.COM ',
      companyId: 'company-b', isActive: false,
    } as any);
    expect(mockPrisma.companyUser.updateMany).toHaveBeenCalledWith({
      where: { id: 'user-b', companyId: 'company-a' },
      data: { first_name: 'Ana', email: 'ana@ejemplo.com' },
    });
    expect(result.success).toBe(true);
  });

  it('rechaza la edición de un usuario ajeno o inexistente', async () => {
    mockPrisma.companyUser.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.update('admin-a', 'outside', { last_name: 'Lopez' }))
      .rejects.toThrow(NotFoundException);
  });

  it('una cuenta delegada no puede editar datos de un ADMIN, aunque pertenezca a su empresa', async () => {
    mockAccountCompany.mockResolvedValue({ company: { id: 'company-a' }, role: { name: 'SUBADMIN' } });
    mockPrisma.companyUser.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.update('subadmin-a', 'admin-a', { email: 'otro@ejemplo.com' }))
      .rejects.toThrow(NotFoundException);
    expect(mockPrisma.companyUser.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'admin-a', companyId: 'company-a',
        role: { is: { name: { not: 'ADMIN' } } },
      },
      data: { email: 'otro@ejemplo.com' },
    });
  });

  it('no permite una edición vacía', async () => {
    await expect(repo.update('admin-a', 'user-b', { first_name: '  ' }))
      .rejects.toThrow(BadRequestException);
    expect(mockPrisma.companyUser.updateMany).not.toHaveBeenCalled();
  });

  it('cambia estado solo del usuario de la empresa y con el estado esperado', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue({ id: 'user-b', isActive: true });
    const result = await repo.DisableEnable('admin-a', 'user-b');
    expect(mockPrisma.companyUser.findFirst).toHaveBeenCalledWith({
      where: { id: 'user-b', companyId: 'company-a' },
      select: { id: true, isActive: true },
    });
    expect(mockPrisma.companyUser.updateMany).toHaveBeenCalledWith({
      where: { id: 'user-b', companyId: 'company-a', isActive: true },
      data: { isActive: false },
    });
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.companyUserSession.updateMany).toHaveBeenCalledWith({
      where: { companyUserId: 'user-b', isActive: true },
      data: { isActive: false },
    });
    expect(result.success).toBe(true);
  });

  it('reactivar un usuario NO restaura las sesiones anteriores', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue({ id: 'user-b', isActive: false });
    await repo.DisableEnable('admin-a', 'user-b');
    expect(mockPrisma.companyUser.updateMany).toHaveBeenCalledWith({
      where: { id: 'user-b', companyId: 'company-a', isActive: false },
      data: { isActive: true },
    });
    expect(mockPrisma.companyUserSession.updateMany).toHaveBeenCalledWith({
      where: { companyUserId: 'user-b', isActive: true },
      data: { isActive: false },
    });
  });

  it('rechaza cambiar el estado de cuentas ajenas y de la propia', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue(null);
    await expect(repo.DisableEnable('admin-a', 'outside'))
      .rejects.toThrow(NotFoundException);
    await expect(repo.DisableEnable('admin-a', 'admin-a'))
      .rejects.toThrow(BadRequestException);
    expect(mockPrisma.companyUser.updateMany).not.toHaveBeenCalled();
  });

  it('una cuenta delegada no puede desactivar cuentas ADMIN de su empresa', async () => {
    mockAccountCompany.mockResolvedValue({ company: { id: 'company-a' }, role: { name: 'SUBADMIN' } });
    mockPrisma.companyUser.findFirst.mockResolvedValue(null);
    await expect(repo.DisableEnable('subadmin-a', 'admin-a')).rejects.toThrow(NotFoundException);
    expect(mockPrisma.companyUser.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'admin-a', companyId: 'company-a',
        role: { is: { name: { not: 'ADMIN' } } },
      },
      select: { id: true, isActive: true },
    });
    expect(mockPrisma.companyUser.updateMany).not.toHaveBeenCalled();
  });

  it('rechaza el cambio de estado concurrente', async () => {
    mockPrisma.companyUser.findFirst.mockResolvedValue({ id: 'user-b', isActive: false });
    mockPrisma.companyUser.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.DisableEnable('admin-a', 'user-b'))
      .rejects.toThrow(ConflictException);
    expect(mockPrisma.companyUserSession.updateMany).not.toHaveBeenCalled();
  });
});
