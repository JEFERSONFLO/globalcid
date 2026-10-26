import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import {
  parseReservationBusSeatIds, pendingBusHoldCutoff,
  validateAndLockBusSeatReservation, occupiedSeatsForBusDeparture,
} from './reservation-bus-seat-lock';

const departure = {
  id: 'salida-1', busId: 'bus-1', routeId: 'ruta-1', price: 15,
  encomiendaCost: 5, status: true, available: true,
  endDate: new Date('2099-01-01'), companyTenantId: 'empresa-1',
  bus: { companyId: 'empresa-1', status: 'ACTIVE' },
};
const tx = {
  $queryRaw: jest.fn(),
  busAvailability: { findUnique: jest.fn() },
  busSeat: { findMany: jest.fn() },
  reservationSeatBus: { findMany: jest.fn() },
};
const input = {
  busAvailabilityId: 'salida-1', busId: 'bus-1', routeId: 'ruta-1',
  companyId: 'empresa-1', seatIds: ['seat-1'],
};

describe('ReservationBus — reserva por salida con retención de 15 minutos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    tx.$queryRaw.mockResolvedValue([{ id: 'salida-1' }]);
    tx.busAvailability.findUnique.mockResolvedValue(departure);
    tx.busSeat.findMany.mockResolvedValue([{ id: 'seat-1' }]);
    tx.reservationSeatBus.findMany.mockResolvedValue([]);
  });

  it('retiene un PENDING por 15 minutos', () => {
    const now = new Date('2026-10-17T18:00:00Z');
    expect(pendingBusHoldCutoff(now).toISOString()).toBe('2026-10-17T17:45:00.000Z');
  });
  it('rechaza identificadores vacíos o duplicados', () => {
    expect(() => parseReservationBusSeatIds('s1,,s2')).toThrow(BadRequestException);
    expect(() => parseReservationBusSeatIds('s1,s1')).toThrow(BadRequestException);
    expect(parseReservationBusSeatIds(' s1 , s2 ')).toEqual(['s1', 's2']);
  });
  it('adquiere el bloqueo sobre la salida antes de consultar los asientos', async () => {
    const events: string[] = [];
    tx.$queryRaw.mockImplementation(async () => { events.push('lock'); return [{ id: 'salida-1' }]; });
    tx.busAvailability.findUnique.mockImplementation(async () => { events.push('read'); return departure; });
    await validateAndLockBusSeatReservation(tx as never, input);
    expect(events).toEqual(['lock', 'read']);
    expect(tx.reservationSeatBus.findMany).toHaveBeenCalledWith({
      where: {
        seatId: { in: ['seat-1'] },
        reservationBus: {
          busAvailabilityId: 'salida-1',
          used: { in: ['ACTIVE', 'UNUSED'] },
          OR: [
            { status: 'ACCEPTED' },
            { status: 'PENDING', createdAt: { gt: expect.any(Date) } },
          ],
        },
      },
      select: { seatId: true },
    });
  });
  it('evita la doble venta para la misma salida', async () => {
    tx.reservationSeatBus.findMany.mockResolvedValue([{ seatId: 'seat-1' }]);
    await expect(validateAndLockBusSeatReservation(tx as never, input)).rejects.toThrow(ConflictException);
  });
  it('no permite usar un asiento de otro bus o fuera de servicio', async () => {
    tx.busSeat.findMany.mockResolvedValue([]);
    await expect(validateAndLockBusSeatReservation(tx as never, input)).rejects.toThrow(BadRequestException);
  });
  it('no permite reservar en bus inactivo ni con ruta o empresa diferentes', async () => {
    tx.busAvailability.findUnique.mockResolvedValue({ ...departure, bus: { ...departure.bus, status: 'MAINTENANCE' } });
    await expect(validateAndLockBusSeatReservation(tx as never, input)).rejects.toThrow(ConflictException);
    tx.busAvailability.findUnique.mockResolvedValue(departure);
    await expect(validateAndLockBusSeatReservation(tx as never, { ...input, routeId: 'otra' })).rejects.toThrow(BadRequestException);
    await expect(validateAndLockBusSeatReservation(tx as never, { ...input, companyId: 'otra' })).rejects.toThrow(BadRequestException);
  });
  it('rechaza salidas desactivadas, vencidas o inexistentes', async () => {
    tx.busAvailability.findUnique.mockResolvedValue({ ...departure, available: false });
    await expect(validateAndLockBusSeatReservation(tx as never, input)).rejects.toThrow(ConflictException);
    tx.busAvailability.findUnique.mockResolvedValue({ ...departure, endDate: new Date('2000-01-01') });
    await expect(validateAndLockBusSeatReservation(tx as never, input)).rejects.toThrow(ConflictException);
    tx.$queryRaw.mockResolvedValue([]);
    await expect(validateAndLockBusSeatReservation(tx as never, input)).rejects.toThrow(NotFoundException);
  });
  it('exige asiento excepto si el pedido tiene encomienda', async () => {
    await expect(validateAndLockBusSeatReservation(tx as never, { ...input, seatIds: [] })).rejects.toThrow(BadRequestException);
    await expect(validateAndLockBusSeatReservation(tx as never, { ...input, seatIds: [], allowNoSeats: true })).resolves.toBeTruthy();
  });
  it('calcula los asientos ocupados por la salida sin usar bookingStatus global', async () => {
    tx.reservationSeatBus.findMany.mockResolvedValue([{ seatId: 'seat-1' }]);
    const occupied = await occupiedSeatsForBusDeparture(tx as never, 'salida-1');
    expect(occupied.has('seat-1')).toBe(true);
    expect(tx.reservationSeatBus.findMany).toHaveBeenCalledWith({
      where: { reservationBus: expect.objectContaining({ busAvailabilityId: 'salida-1' }) },
      select: { seatId: true },
    });
  });
});
