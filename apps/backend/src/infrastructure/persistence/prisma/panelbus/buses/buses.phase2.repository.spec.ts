const db = {
  bus: { findFirst: jest.fn(), findUnique: jest.fn(), updateMany: jest.fn(), update: jest.fn() },
  route: { findFirst: jest.fn() },
  busAvailability: { findFirst: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/admin-utils', () => ({
  AccountCompany: jest.fn().mockResolvedValue({ company: { id: 'empresa-a' } }),
}));
jest.mock('src/utils/type-route.utils', () => ({ routetypeValid: jest.fn() }));

import { ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaBusesRepository } from './buses.repository';

const repo = new PrismaBusesRepository();

describe('Buses — cambios de estado y ruta con operaciones futuras', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.bus.findFirst.mockResolvedValue({ id: 'bus-a', status: 'ACTIVE' });
    db.bus.findUnique.mockResolvedValue({ id: 'bus-a', routeId: 'ruta-antigua' });
    db.busAvailability.findFirst.mockResolvedValue(null);
    db.route.findFirst.mockResolvedValue({ id: 'ruta-nueva' });
    db.bus.updateMany.mockResolvedValue({ count: 1 });
  });

  it('no desactiva un bus con viajes futuros o reservas vigentes', async () => {
    db.busAvailability.findFirst.mockResolvedValue({ id: 'viaje-futuro' });
    await expect(repo.deleteBus('actor', 'bus-a')).rejects.toThrow(ConflictException);
    expect(db.bus.updateMany).not.toHaveBeenCalled();
    expect(db.busAvailability.findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({ busId: 'bus-a', companyTenantId: 'empresa-a' }),
      select: { id: true },
    });
  });

  it('desactiva bus libre con actualizacion condicionada por empresa y estado', async () => {
    await repo.deleteBus('actor', 'bus-a');
    expect(db.bus.updateMany).toHaveBeenCalledWith({
      where: { id: 'bus-a', companyId: 'empresa-a', status: 'ACTIVE' },
      data: { status: 'INACTIVE' },
    });
  });

  it('permite reactivar un bus INACTIVE', async () => {
    db.bus.findFirst.mockResolvedValue({ id: 'bus-a', status: 'INACTIVE' });
    await repo.deleteBus('actor', 'bus-a');
    expect(db.bus.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { status: 'ACTIVE' } }));
    expect(db.busAvailability.findFirst).not.toHaveBeenCalled();
  });

  it('no convierte MAINTENANCE automaticamente a ACTIVE', async () => {
    db.bus.findFirst.mockResolvedValue({ id: 'bus-a', status: 'MAINTENANCE' });
    await expect(repo.deleteBus('actor', 'bus-a')).rejects.toThrow(ConflictException);
    expect(db.bus.updateMany).not.toHaveBeenCalled();
  });

  it('permite pasar a MAINTENANCE solo si no tiene viajes vigentes', async () => {
    await repo.setBusStatus('actor', 'bus-a', 'MAINTENANCE' as never);
    expect(db.bus.updateMany).toHaveBeenCalledWith({
      where: { id: 'bus-a', companyId: 'empresa-a', status: 'ACTIVE' },
      data: { status: 'MAINTENANCE' },
    });
    db.busAvailability.findFirst.mockResolvedValue({ id: 'viaje-futuro' });
    await expect(repo.setBusStatus('actor', 'bus-a', 'MAINTENANCE' as never))
      .rejects.toThrow(ConflictException);
  });

  it('permite salir explicitamente de MAINTENANCE', async () => {
    db.bus.findFirst.mockResolvedValue({ id: 'bus-a', status: 'MAINTENANCE' });
    await repo.setBusStatus('actor', 'bus-a', 'ACTIVE' as never);
    expect(db.bus.updateMany).toHaveBeenCalledWith({
      where: { id: 'bus-a', companyId: 'empresa-a', status: 'MAINTENANCE' },
      data: { status: 'ACTIVE' },
    });
  });

  it('detecta actualizaciones concurrentes del estado', async () => {
    db.bus.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.deleteBus('actor', 'bus-a')).rejects.toThrow(ConflictException);
  });

  it('no permite cambiar la ruta con programaciones futuras', async () => {
    db.busAvailability.findFirst.mockResolvedValue({ id: 'viaje-futuro' });
    await expect(repo.editBus('actor', 'bus-a', { routeId: 'ruta-nueva' })).rejects.toThrow(ConflictException);
    expect(db.bus.update).not.toHaveBeenCalled();
  });

  it('rechaza cambiar a una ruta no activa', async () => {
    db.route.findFirst.mockResolvedValue(null);
    await expect(repo.editBus('actor', 'bus-a', { routeId: 'ruta-nueva' })).rejects.toThrow(ForbiddenException);
    expect(db.bus.update).not.toHaveBeenCalled();
  });

  it('permite editar otros datos sin cambiar ruta ni bloquear por viajes', async () => {
    await repo.editBus('actor', 'bus-a', { model: 'Nuevo modelo' });
    expect(db.busAvailability.findFirst).not.toHaveBeenCalled();
    expect(db.bus.update).toHaveBeenCalled();
  });
});
