import { NotFoundException } from '@nestjs/common';

const db = {
  companyUser: { findFirst: jest.fn() },
  reservationBus: { findFirst: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/Reservation/Seats/reservation-bus-seat-lock', () => ({
  parseReservationBusSeatIds: jest.fn(),
  validateAndLockBusSeatReservation: jest.fn(),
  occupiedSeatsForBusDeparture: jest.fn(),
}));
import { PrismaPostRepository } from './post.repository';

const repo = new PrismaPostRepository();
const cashSale: any = {
  id: 'reserva-1', status: 'ACCEPTED', used: 'UNUSED',
  createdAt: new Date('2026-10-10T12:00:00Z'), totalPrice: 42,
  seatsReserved: 2, reservedSeats: [{ seat: { name: '1A' } }, { seat: { name: '1B' } }],
  passengerclient: { id: 'client-1', firstName: 'Ana', lastName: 'Paz', documentNumber: '12345678' },
  bus: { plate: 'ABC-123' },
  busAvailability: { id: 'salida-1', startDate: new Date('2026-10-20T15:00:00Z') },
  payments: [{ id: 'pago-1', amount: 42, method: 'CAJA:001', createdAt: new Date('2026-10-10T12:00:00Z') }],
};

describe('ReservationBus — consulta segura de venta cobrada en caja', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.companyUser.findFirst.mockResolvedValue({ companyId: 'empresa-1' });
    db.reservationBus.findFirst.mockResolvedValue(cashSale);
  });

  it('aisla la venta por empresa tanto en bus como en salida', async () => {
    await repo.recuperarVentaCaja('cajero-1', 'reserva-1');
    expect(db.companyUser.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'cajero-1', isActive: true },
    }));
    expect(db.reservationBus.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        id: 'reserva-1',
        bus: { companyId: 'empresa-1' },
        busAvailability: { companyTenantId: 'empresa-1' },
      },
    }));
  });

  it('no permite recuperar una reserva ajena o inexistente', async () => {
    db.reservationBus.findFirst.mockResolvedValueOnce(null);
    await expect(repo.recuperarVentaCaja('cajero-1', 'ajena')).rejects.toThrow(NotFoundException);
  });

  it('no permite recuperar como caja una reserva sin pago de caja aprobado', async () => {
    db.reservationBus.findFirst.mockResolvedValueOnce({ ...cashSale, payments: [] });
    await expect(repo.recuperarVentaCaja('cajero-1', 'reserva-1')).rejects.toThrow(NotFoundException);
    expect(db.reservationBus.findFirst.mock.calls[0][0].select.payments.where).toEqual({
      status: 'approved', method: { startsWith: 'CAJA:' },
    });
  });

  it('no permite consultar con una cuenta de empresa inactiva', async () => {
    db.companyUser.findFirst.mockResolvedValueOnce(null);
    await expect(repo.recuperarVentaCaja('cajero-1', 'reserva-1')).rejects.toThrow(NotFoundException);
    expect(db.reservationBus.findFirst).not.toHaveBeenCalled();
  });

  it('devuelve el cobro real pero NO inventa un estado fiscal ni reintenta la factura', async () => {
    const sale = await repo.recuperarVentaCaja('cajero-1', 'reserva-1');
    expect(sale).toEqual(expect.objectContaining({
      reservationId: 'reserva-1', reservationStatus: 'ACCEPTED',
      totalPrice: 42, paidAmount: 42, seats: ['1A', '1B'],
      requiresPaymentReview: false, invoiceStatus: 'UNVERIFIED',
      invoiceVerificationRequired: true, canRetryInvoice: false,
    }));
    expect(db.reservationBus.findFirst).toHaveBeenCalledTimes(1);
  });

  it('marca para revisión pagos duplicados o importes que no coinciden', async () => {
    db.reservationBus.findFirst.mockResolvedValueOnce({
      ...cashSale, payments: [{ ...cashSale.payments[0], amount: 5 }],
    });
    expect((await repo.recuperarVentaCaja('cajero-1', 'reserva-1')).requiresPaymentReview).toBe(true);
    db.reservationBus.findFirst.mockResolvedValueOnce({
      ...cashSale, payments: [cashSale.payments[0], { ...cashSale.payments[0], id: 'pago-2' }],
    });
    expect((await repo.recuperarVentaCaja('cajero-1', 'reserva-1')).requiresPaymentReview).toBe(true);
  });

  it('no expone una factura externa como emitida al consultar una venta rechazada', async () => {
    db.reservationBus.findFirst.mockResolvedValueOnce({ ...cashSale, status: 'REJECTED' });
    const result = await repo.recuperarVentaCaja('cajero-1', 'reserva-1');
    expect(result.requiresPaymentReview).toBe(true);
    expect(result.invoiceStatus).toBe('UNVERIFIED');
  });
});
