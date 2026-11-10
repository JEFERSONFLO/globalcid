const db = {
  bus: { findFirst: jest.fn() },
  route: { findFirst: jest.fn() },
  terminal: { count: jest.fn() },
  busAvailability: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
  reservationBus: { count: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/admin-utils', () => ({
  AccountCompany: jest.fn().mockResolvedValue({ company: { id: 'empresa-a' } }),
}));

import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaBusesAvailableRepository } from './buses-available.repository';

const repo = new PrismaBusesAvailableRepository();
const createDto = {
  busId: 'bus-a', routeId: 'ruta-a', departureTerminalId: 'salida', arrivalTerminalId: 'llegada',
  startDate: '2026-11-01T10:00:00.000Z', endDate: '2026-11-01T12:00:00.000Z',
  departureTime: '10:00', arrivalTime: '12:00', durationMinutes: '120', price: 20,
};

describe('Programacion de buses — pertenencia y estado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.bus.findFirst.mockResolvedValue({ id: 'bus-a' });
    db.route.findFirst.mockResolvedValue({ id: 'ruta-a' });
    db.terminal.count.mockResolvedValue(2);
    db.busAvailability.findFirst.mockResolvedValue({ busId: 'bus-a', routeId: 'ruta-a' });
    db.reservationBus.count.mockResolvedValue(0);
  });

  it('niega la programacion de buses ajenos o inactivos', async () => {
    db.bus.findFirst.mockResolvedValue(null);
    await expect(repo.busrecreateservationavailable('actor', createDto)).rejects.toThrow(BadRequestException);
    expect(db.bus.findFirst).toHaveBeenCalledWith({
      where: { id: 'bus-a', companyId: 'empresa-a', status: 'ACTIVE' },
      select: { id: true },
    });
    expect(db.busAvailability.create).not.toHaveBeenCalled();
  });

  it('niega rutas desactivadas o incompatibles con viajes reservados', async () => {
    db.route.findFirst.mockResolvedValue(null);
    await expect(repo.busrecreateservationavailable('actor', createDto)).rejects.toThrow(BadRequestException);
    expect(db.busAvailability.create).not.toHaveBeenCalled();
    expect(db.route.findFirst).toHaveBeenCalledWith({
      where: { id: 'ruta-a', active: true, OR: [{ tripMode: 'RESERVED' }, { tripMode: 'BOTH' }, { allowBoth: true }] },
      select: { id: true },
    });
  });

  it('permite crear con bus y ruta vigentes de la empresa', async () => {
    await repo.busrecreateservationavailable('actor', createDto);
    expect(db.busAvailability.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        busId: 'bus-a', routeId: 'ruta-a', companyTenantId: 'empresa-a',
      }),
    });
  });

  it('no edita programaciones ajenas', async () => {
    db.busAvailability.findFirst.mockResolvedValue(null);
    await expect(repo.busreditteservationavailable('actor', {}, 'programacion-ajena'))
      .rejects.toThrow(NotFoundException);
    expect(db.busAvailability.update).not.toHaveBeenCalled();
  });

  it('no mueve una programacion con reservas vigentes a otro bus', async () => {
    db.reservationBus.count.mockResolvedValue(1);
    await expect(repo.busreditteservationavailable('actor', { busId: 'bus-b' }, 'programacion'))
      .rejects.toThrow(ConflictException);
    expect(db.busAvailability.update).not.toHaveBeenCalled();
  });

  it('al editar mantiene el filtro por empresa y vuelve a validar el bus', async () => {
    await repo.busreditteservationavailable('actor', { busId: 'bus-b' }, 'programacion');
    expect(db.bus.findFirst).toHaveBeenCalledWith({
      where: { id: 'bus-b', companyId: 'empresa-a', status: 'ACTIVE' },
      select: { id: true },
    });
    expect(db.busAvailability.update).toHaveBeenCalledWith({
      where: { id: 'programacion', companyTenantId: 'empresa-a' },
      data: { busId: 'bus-b' },
    });
  });
});
