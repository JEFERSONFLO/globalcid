const mockPrisma = { $transaction: jest.fn(), route: { findFirst: jest.fn() } };
jest.mock('src/lib/prisma', () => ({ prisma: mockPrisma }));
jest.mock('src/utils/admin-utils', () => ({
  AccountCompany: jest.fn().mockResolvedValue({ company: { id: 'company-a' } }),
}));
jest.mock('src/utils/limitBus-company.utils', () => ({ validMaxBus: jest.fn() }));
jest.mock('src/utils/type-route.utils', () => ({ routetypeValid: jest.fn() }));

import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaBusesRepository } from './buses.repository';

const tx = {
  svgLayout: { findUnique: jest.fn() },
  bus: { create: jest.fn(), findUnique: jest.fn() },
  busSeat: { createMany: jest.fn() },
};
const repo = new PrismaBusesRepository();
const payload = {
  brand: 'Mercedes', model: 'Tourismo', plate: 'ABC-123', floors: 1,
  seatsTotal: 42, routeId: 'route-1', allowPackages: false, type: 'standard',
  vehicleType: 'bus', svgLayoutId: 'layout-1', seatAssignments: [],
};
const layoutWithSeats = (count: number) => ({
  floors: [{
    floor: 1,
    seats: Array.from({ length: count }, (_, i) => ({
      id: `svg-db-${i + 1}`,
      svgSeatId: `seat-${i + 1}`,
      label: null,
    })),
  }],
});

describe('Buses — creacion de asientos desde el layout SVG', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.route.findFirst.mockResolvedValue({ id: 'route-1' });
    mockPrisma.$transaction.mockImplementation(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx));
    tx.svgLayout.findUnique.mockResolvedValue(layoutWithSeats(42));
    tx.bus.create.mockResolvedValue({ id: 'bus-1' });
    tx.bus.findUnique.mockResolvedValue({ id: 'bus-1', seats: [] });
    tx.busSeat.createMany.mockResolvedValue({ count: 42 });
  });

  it('crea los 42 BusSeat aunque seatAssignments llegue vacio', async () => {
    await repo.createBus('user-1', { ...payload } as never);
    expect(tx.svgLayout.findUnique).toHaveBeenCalledWith({
      where: { id: 'layout-1' },
      select: { floors: { select: { floor: true, seats: { select: {
        id: true, svgSeatId: true, label: true,
      } } } } },
    });
    expect(tx.busSeat.createMany).toHaveBeenCalledWith({ data: expect.arrayContaining([
      { busId: 'bus-1', svgSeatId: 'svg-db-1', name: 'P1-seat-1' },
      { busId: 'bus-1', svgSeatId: 'svg-db-42', name: 'P1-seat-42' },
    ]) });
    expect(tx.busSeat.createMany.mock.calls[0][0].data).toHaveLength(42);
  });

  it('personaliza solo nombres proporcionados y crea los demas automaticamente', async () => {
    await repo.createBus('user-1', {
      ...payload, seatAssignments: [{ seatSvgId: 'svg-db-2', name: ' VIP 2 ' }],
    } as never);
    const seats = tx.busSeat.createMany.mock.calls[0][0].data;
    expect(seats[1].name).toBe('VIP 2');
    expect(seats[0].name).toBe('P1-seat-1');
    expect(seats).toHaveLength(42);
  });

  it('rechaza layouts con menos asientos que la capacidad declarada', async () => {
    tx.svgLayout.findUnique.mockResolvedValue(layoutWithSeats(41));
    await expect(repo.createBus('user-1', { ...payload } as never)).rejects.toThrow(BadRequestException);
    expect(tx.bus.create).not.toHaveBeenCalled();
  });

  it('rechaza un layout inexistente o con pisos diferentes', async () => {
    tx.svgLayout.findUnique.mockResolvedValue(null);
    await expect(repo.createBus('user-1', { ...payload } as never)).rejects.toThrow(NotFoundException);
    tx.svgLayout.findUnique.mockResolvedValue(layoutWithSeats(42));
    await expect(repo.createBus('user-1', { ...payload, floors: 2 } as never)).rejects.toThrow(BadRequestException);
    expect(tx.bus.create).not.toHaveBeenCalled();
  });

  it('rechaza asignaciones a un SvgSeat de otro layout', async () => {
    await expect(repo.createBus('user-1', {
      ...payload, seatAssignments: [{ seatSvgId: 'foreign', name: '10' }],
    } as never)).rejects.toThrow(BadRequestException);
    expect(tx.bus.create).not.toHaveBeenCalled();
  });

  it('rechaza duplicar un asiento del mismo layout', async () => {
    await expect(repo.createBus('user-1', {
      ...payload, seatAssignments: [
        { seatSvgId: 'svg-db-1', name: 'A' },
        { seatSvgId: 'svg-db-1', name: 'B' },
      ],
    } as never)).rejects.toThrow(BadRequestException);
    expect(tx.bus.create).not.toHaveBeenCalled();
  });

  it('no permite nombres personalizados vacios', async () => {
    await expect(repo.createBus('user-1', {
      ...payload, seatAssignments: [{ seatSvgId: 'svg-db-1', name: '   ' }],
    } as never)).rejects.toThrow(BadRequestException);
    expect(tx.bus.create).not.toHaveBeenCalled();
  });
});
