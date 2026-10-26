const mockPrisma = {
  companyTenant: { findUnique: jest.fn() },
  $transaction: jest.fn(),
};
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('src/utils/admin-utils', () => ({ accountValid: jest.fn() }));
// La suspensión no depende del cifrado; evitamos requerir MASTER_KEY en este test unitario.
jest.mock('src/utils/crypto.util', () => ({
  encryptText: jest.fn(),
  decryptText: jest.fn(),
}));

import { ConflictException } from '@nestjs/common';
import { PrismaAdminRepository } from './admin.repository';

const repo = new PrismaAdminRepository({} as any);
describe('Estado de empresa — revocacion atomica de sesiones Bus', () => {
  const tx = {
    companyTenant: { updateMany: jest.fn(), findUniqueOrThrow: jest.fn() },
    companyUserSession: { updateMany: jest.fn() },
  };
  beforeEach(() => {
    jest.resetAllMocks();
    mockPrisma.$transaction.mockImplementation((callback: (trx: typeof tx) => Promise<unknown>) => callback(tx));
    tx.companyTenant.updateMany.mockResolvedValue({ count: 1 });
    tx.companyTenant.findUniqueOrThrow.mockResolvedValue({ id: 'company-a', status: 'SUSPENDED' });
  });

  it('suspende empresa y revoca todas sus sesiones Bus en una transaccion', async () => {
    mockPrisma.companyTenant.findUnique.mockResolvedValue({ status: 'ACTIVE' });
    await repo.toggleCompanyStatus('admin-a', 'company-a');
    expect(tx.companyTenant.updateMany).toHaveBeenCalledWith({
      where: { id: 'company-a', status: 'ACTIVE' }, data: { status: 'SUSPENDED' },
    });
    expect(tx.companyUserSession.updateMany).toHaveBeenCalledWith({
      where: { isActive: true, companyUser: { companyId: 'company-a' } },
      data: { isActive: false },
    });
  });

  it('reactivar no restaura sesiones antiguas', async () => {
    mockPrisma.companyTenant.findUnique.mockResolvedValue({ status: 'SUSPENDED' });
    await repo.toggleCompanyStatus('admin-a', 'company-a');
    expect(tx.companyUserSession.updateMany).not.toHaveBeenCalled();
  });

  it('un cambio de estado concurrente aborta la transaccion', async () => {
    mockPrisma.companyTenant.findUnique.mockResolvedValue({ status: 'ACTIVE' });
    tx.companyTenant.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.toggleCompanyStatus('admin-a', 'company-a'))
      .rejects.toThrow(ConflictException);
    expect(tx.companyUserSession.updateMany).not.toHaveBeenCalled();
  });
});
