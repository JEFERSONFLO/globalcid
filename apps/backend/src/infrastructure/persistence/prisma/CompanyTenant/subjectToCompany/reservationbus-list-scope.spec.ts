const db = { reservationBus: { findMany: jest.fn(), findFirst: jest.fn() } };
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/admin-utils', () => ({
  AccountCompany: jest.fn().mockResolvedValue({ company: { id: 'empresa-a' } }),
  accountValidUser: jest.fn(),
}));

import { PrismaSubjectToCompanyRepository } from './subjectToCompany.repository';
import { accountValidUser } from 'src/utils/admin-utils';
import { NotFoundException } from '@nestjs/common';

const repo = new PrismaSubjectToCompanyRepository();

describe('ReservationBus — listado aislado por empresa', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.reservationBus.findMany.mockResolvedValue([]);
    db.reservationBus.findFirst.mockResolvedValue(null);
    jest.mocked(accountValidUser).mockResolvedValue({ users: [{ id: 'pasajero-a' }] } as never);
  });

  it('limita ALL a las salidas de la empresa del usuario y carga el cliente de caja', async () => {
    await repo.reservationAll('admin-a', 'ALL');
    expect(db.reservationBus.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { busAvailability: { companyTenantId: 'empresa-a' } },
      select: expect.objectContaining({
        passengerclient: {
          select: {
            id: true, firstName: true, lastName: true,
            documentNumber: true, email: true,
          },
        },
      }),
    }));
  });

  it('combina estado REJECTED con la restricción por empresa', async () => {
    await repo.reservationAll('admin-a', 'REJECTED');
    expect(db.reservationBus.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        busAvailability: { companyTenantId: 'empresa-a' },
        status: 'REJECTED',
      },
    }));
  });

  it('filtra EXPIRED por vencimiento, estado y uso, sin quitar aislamiento', async () => {
    await repo.reservationAll('admin-a', 'EXPIRED');
    expect(db.reservationBus.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        busAvailability: { companyTenantId: 'empresa-a' },
        status: 'PENDING',
        used: { in: ['ACTIVE', 'UNUSED'] },
        createdAt: { lte: expect.any(Date) },
      },
    }));
  });

  it('devuelve EXPIRED solo como campo derivado, conservando status PENDING', async () => {
    db.reservationBus.findMany.mockResolvedValue([{
      id: 'r-1', status: 'PENDING', used: 'UNUSED',
      createdAt: new Date(Date.now() - 16 * 60_000),
    }]);
    const result = await repo.reservationAll('admin-a', 'ALL');
    expect(result[0]).toEqual(expect.objectContaining({
      status: 'PENDING', effectiveStatus: 'EXPIRED', holdExpired: true,
      holdExpiresAt: expect.any(Date),
    }));
  });

  it('la reserva individual de pasajero exige propietario autenticado', async () => {
    await expect(repo.reservationcompanyId('cuenta-a', 'reserva-secreta')).rejects.toBeInstanceOf(NotFoundException);
    expect(accountValidUser).toHaveBeenCalledWith('cuenta-a');
    expect(db.reservationBus.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'reserva-secreta', passengerId: { in: ['pasajero-a'] } },
    }));
  });

  it('la reserva propia incluye el estado virtual sin modificar status', async () => {
    db.reservationBus.findFirst.mockResolvedValue({
      id: 'r-1', status: 'PENDING', used: 'UNUSED',
      createdAt: new Date(Date.now() - 20 * 60_000),
    });
    const result = await repo.reservationcompanyId('cuenta-a', 'r-1');
    expect(result).toEqual(expect.objectContaining({
      id: 'r-1', status: 'PENDING', effectiveStatus: 'EXPIRED', holdExpired: true,
    }));
  });

  it('el historial del pasajero muestra los vencimientos de modo derivado', async () => {
    db.reservationBus.findMany.mockResolvedValue([{
      id: 'r-2', status: 'PENDING', used: 'UNUSED',
      createdAt: new Date(Date.now() - 20 * 60_000),
    }]);
    const result = await repo.reservationHistory('cuenta-a');
    expect(db.reservationBus.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { passengerId: 'pasajero-a' },
      select: expect.objectContaining({ used: true, createdAt: true }),
    }));
    expect(result[0].effectiveStatus).toBe('EXPIRED');
  });
});
