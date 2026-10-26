import { BadRequestException } from '@nestjs/common';

const tx = {
  client: { findFirst: jest.fn() },
  reservationBus: { create: jest.fn() },
  encomienda: { createMany: jest.fn() },
};
const db = {
  companyUser: { findFirst: jest.fn() },
  $transaction: jest.fn(),
  notificationCompanyTenant: { create: jest.fn() },
};
const validateAndLock = jest.fn();
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/Reservation/Seats/reservation-bus-seat-lock', () => ({
  parseReservationBusSeatIds: jest.fn((raw: string) => raw.split(',')),
  validateAndLockBusSeatReservation: validateAndLock,
  occupiedSeatsForBusDeparture: jest.fn(),
}));
import { PrismaPostRepository } from './post.repository';

const repo = new PrismaPostRepository();
const data: any = {
  busAvailabilityId: 'salida-1', busId: 'bus-1', idRoute: 'ruta-1',
  id_client: 'client-1', seatIds: 'seat-1', paymentReceived: true,
  paymentMethodCode: '001', encomiendas: [],
  datafactura: {
    items: [{ name_description: 'SERVICIO DE TRANSPORTE DE PASAJEROS', cantidad: 1, precio_unitario: 20 }],
    descuento_global: 0,
  },
};

describe('ReservationBus — venta de caja cobrada', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.companyUser.findFirst.mockResolvedValue({ companyId: 'empresa-1' });
    db.$transaction.mockImplementation(async (fn: any) => fn(tx));
    validateAndLock.mockResolvedValue({
      id: 'salida-1', busId: 'bus-1', routeId: 'ruta-1', price: 20,
    });
    tx.client.findFirst.mockResolvedValue({ id: 'client-1' });
    tx.reservationBus.create.mockImplementation(async ({ data: reservation }: any) => ({
      id: 'reserva-1', passengerId: null, ...reservation,
    }));
    db.notificationCompanyTenant.create.mockResolvedValue({ id: 'aviso-1' });
  });

  it('confirma la venta y guarda el pago junto a la reserva, dentro de una transacción', async () => {
    const result = await repo.facturaReservation('account-1', data);
    expect(result.reservation.status).toBe('ACCEPTED');
    expect(tx.reservationBus.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        status: 'ACCEPTED',
        totalPrice: 20,
        payments: { create: { amount: 20, status: 'approved', method: 'CAJA:001' } },
        reservedSeats: { create: [{ seatId: 'seat-1' }] },
      }),
    }));
    expect(db.$transaction).toHaveBeenCalledTimes(1);
  });

  it('registra el importe real de la caja si el cajero personaliza el precio', async () => {
    const personalizado = {
      ...data,
      datafactura: {
        items: [{ name_description: 'SERVICIO DE TRANSPORTE DE PASAJEROS', cantidad: 1, precio_unitario: 18 }],
        descuento_global: 0,
      },
    };
    await repo.facturaReservation('account-1', personalizado);
    expect(tx.reservationBus.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ totalPrice: 18, payments: { create: expect.objectContaining({ amount: 18 }) } }),
    }));
  });

  it('rechaza comprobante con cantidad distinta a los asientos seleccionados', async () => {
    const invalido = {
      ...data,
      datafactura: {
        items: [{ name_description: 'SERVICIO DE TRANSPORTE DE PASAJEROS', cantidad: 2, precio_unitario: 20 }],
      },
    };
    await expect(repo.facturaReservation('account-1', invalido))
      .rejects.toThrow('no coincide con los asientos');
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('no permite declarar venta sin cobro verificado', async () => {
    await expect(repo.facturaReservation('account-1', { ...data, paymentReceived: false }))
      .rejects.toThrow(BadRequestException);
    expect(db.$transaction).not.toHaveBeenCalled();
    await expect(repo.facturaReservation('account-1', { ...data, paymentMethodCode: ' ' }))
      .rejects.toThrow(BadRequestException);
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('no vende a un cliente de otra empresa', async () => {
    tx.client.findFirst.mockResolvedValue(null);
    await expect(repo.facturaReservation('account-1', data))
      .rejects.toThrow('El cliente no pertenece a tu empresa');
    expect(tx.reservationBus.create).not.toHaveBeenCalled();
  });
});
