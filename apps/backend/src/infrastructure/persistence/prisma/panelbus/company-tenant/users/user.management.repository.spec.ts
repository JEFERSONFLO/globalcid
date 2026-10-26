const mockPrisma = {
  companyRole: { findFirst: jest.fn() },
  companyUser: { create: jest.fn() },
};
const mockAccountCompany = jest.fn();
const mockHash = jest.fn();

jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('src/utils/admin-utils', () => ({ AccountCompany: mockAccountCompany }));
jest.mock('bcryptjs', () => ({ hash: mockHash }));

import { BadRequestException } from '@nestjs/common';
import { PrismaUserManagementRepository } from './user.management.repository';
import type { CreatePanelBusUserDto } from 'src/aplication/dtos/panelbus/user/create-user.dto';

const payload: CreatePanelBusUserDto = {
  dni: '52357412', first_name: 'Ana', last_name: 'López',
  email: 'ANA@EJEMPLO.COM', password: 'Password123!',
  phone: '987654321', address: 'Lima', role: 'role-a',
};

describe('Usuarios Bus — creación aislada por empresa', () => {
  const repository = new PrismaUserManagementRepository();
  beforeEach(() => {
    jest.resetAllMocks();
    mockAccountCompany.mockResolvedValue({ company: { id: 'company-a' } });
    mockPrisma.companyRole.findFirst.mockResolvedValue({ id: 'role-a' });
    mockPrisma.companyUser.create.mockResolvedValue({ id: 'user-new' });
    mockHash.mockResolvedValue('hashed-password');
  });

  it('crea el usuario en su empresa y almacena contraseña cifrada', async () => {
    const result = await repository.create('admin-a', payload);
    expect(mockAccountCompany).toHaveBeenCalledWith('admin-a');
    expect(mockPrisma.companyRole.findFirst).toHaveBeenCalledWith({
      where: { id: 'role-a', isActive: true,
        OR: [{ companyId: 'company-a' }, { companyId: null, isSystem: true }] },
      select: { id: true },
    });
    expect(mockHash).toHaveBeenCalledWith('Password123!', 10);
    expect(mockPrisma.companyUser.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        companyId: 'company-a', roleId: 'role-a', email: 'ana@ejemplo.com',
        password: 'hashed-password', first_name: 'Ana', last_name: 'López',
      }),
      select: { id: true },
    });
    expect(result).toEqual({ success: true, message: 'Usuario creado correctamente', id: 'user-new' });
    expect(JSON.stringify(result)).not.toContain('hashed-password');
  });

  it('no crea usuarios si el rol es de otra empresa o está inactivo', async () => {
    mockPrisma.companyRole.findFirst.mockResolvedValue(null);
    await expect(repository.create('admin-a', payload)).rejects.toThrow(BadRequestException);
    expect(mockHash).not.toHaveBeenCalled();
    expect(mockPrisma.companyUser.create).not.toHaveBeenCalled();
  });

  it('no envía confirmPassword ni propiedades arbitrarias al repositorio', async () => {
    await repository.create('admin-a', { ...payload, confirmPassword: 'Password123!', injected: true } as CreatePanelBusUserDto);
    const { data } = mockPrisma.companyUser.create.mock.calls[0][0];
    expect(data).not.toHaveProperty('confirmPassword');
    expect(data).not.toHaveProperty('injected');
  });
});
