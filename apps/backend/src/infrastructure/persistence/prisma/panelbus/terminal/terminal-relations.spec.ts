const db = {
  terminal: { findFirst: jest.fn(), count: jest.fn() },
  cashRegister: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
  userAssignment: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  busAvailability: { create: jest.fn(), update: jest.fn(), findFirst: jest.fn() },
  bus: { findFirst: jest.fn() },
  route: { findFirst: jest.fn() },
  reservationBus: { count: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/admin-utils', () => ({
  AccountCompany: jest.fn().mockResolvedValue({ company: { id: 'empresa-1' } }),
}));

import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaAssignmentRepository } from '../cash-register/Assignment/PrismaAssignment.repository';
import { PrismaCashRepository } from '../cash-register/Cash/PrismaCash.repository';
import { PrismaBusesAvailableRepository } from '../reservation/buses-available.repository';

describe('Terminales inactivas o archivadas — nuevas relaciones', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.terminal.findFirst.mockResolvedValue(null);
    db.terminal.count.mockResolvedValue(0);
    db.busAvailability.findFirst.mockResolvedValue({ busId: 'bus-1', routeId: 'ruta-1' });
    db.bus.findFirst.mockResolvedValue({ id: 'bus-1' });
    db.route.findFirst.mockResolvedValue({ id: 'ruta-1' });
    db.reservationBus.count.mockResolvedValue(0);
  });

  it('no crea asignaciones a terminales inactivas/ajenas y espera la validación', async () => {
    const repo = new PrismaAssignmentRepository();
    await expect(repo.assignmentTerminal('usuario', 'terminal', 'actor'))
      .rejects.toThrow(NotFoundException);
    expect(db.terminal.findFirst).toHaveBeenCalledWith({
      where: { id: 'terminal', companyTenantId: 'empresa-1', status: 'ACTIVE' },
    });
    expect(db.userAssignment.create).not.toHaveBeenCalled();
  });

  it('no permite cambiar asignaciones a terminales inactivas', async () => {
    const repo = new PrismaAssignmentRepository();
    await expect(repo.updateassignmentTerminal('asignacion', 'usuario', 'terminal', 'actor'))
      .rejects.toThrow(NotFoundException);
    expect(db.userAssignment.update).not.toHaveBeenCalled();
  });

  it('no crea cajas en terminal inactiva o de otra empresa', async () => {
    const repo = new PrismaCashRepository();
    await expect(repo.create('actor', { terminalId: 't', name: 'Caja', code: 'C1' }))
      .rejects.toThrow(NotFoundException);
    expect(db.terminal.findFirst).toHaveBeenCalledWith({
      where: { id: 't', companyTenantId: 'empresa-1', status: 'ACTIVE' },
      select: { id: true },
    });
    expect(db.cashRegister.create).not.toHaveBeenCalled();
  });

  it('impide mover una caja a terminal desactivada', async () => {
    const repo = new PrismaCashRepository();
    db.cashRegister.findFirst.mockResolvedValue({ id: 'caja' });
    await expect(repo.update('caja', 'actor', { terminalId: 'terminal' }))
      .rejects.toThrow(NotFoundException);
    expect(db.cashRegister.update).not.toHaveBeenCalled();
  });

  it('impide programar viajes desde o hacia terminales inactivas', async () => {
    const repo = new PrismaBusesAvailableRepository();
    const dto = { departureTerminalId: 'salida', arrivalTerminalId: 'llegada' } as never;
    await expect(repo.busrecreateservationavailable('actor', dto))
      .rejects.toThrow(BadRequestException);
    expect(db.busAvailability.create).not.toHaveBeenCalled();
    expect(db.terminal.count).toHaveBeenCalledWith({
      where: { id: { in: ['salida', 'llegada'] }, companyTenantId: 'empresa-1', status: 'ACTIVE' },
    });
  });

  it('valida nuevos IDs en la edición de viajes y limita la empresa', async () => {
    const repo = new PrismaBusesAvailableRepository();
    db.terminal.count.mockResolvedValue(1);
    await repo.busreditteservationavailable('actor', { departureTerminalId: 'salida' }, 'viaje');
    expect(db.busAvailability.update).toHaveBeenCalledWith({
      where: { id: 'viaje', companyTenantId: 'empresa-1' },
      data: { departureTerminalId: 'salida' },
    });
  });
});
