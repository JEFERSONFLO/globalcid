const tx = {
  $queryRaw: jest.fn(),
  reservationPayment: { findUnique: jest.fn(), update: jest.fn() },
  reservationBus: { findUnique: jest.fn(), updateMany: jest.fn() },
  reservationSeatBus: { count: jest.fn() },
};
const db = {
  $transaction: jest.fn(),
  reservationPayment: { update: jest.fn(), create: jest.fn() },
  reservationBus: { findUnique: jest.fn() },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));
import { PrismaPaymentCompanyRepository } from './payment.company.repository';
const repo = new PrismaPaymentCompanyRepository();
const reservation = {
  id: 'reserva-1', busAvailabilityId: 'salida-1',
  status: 'PENDING', used: 'UNUSED', createdAt: new Date(),
  reservedSeats: [{ seatId: 'seat-1' }],
};

describe('ReservationBus — pagos y vencimiento del bloqueo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.$transaction.mockImplementation(async (callback) => callback(tx));
    db.reservationBus.findUnique.mockResolvedValue(reservation);
    tx.$queryRaw.mockResolvedValue([{ id: 'salida-1' }]);
    tx.reservationPayment.findUnique.mockResolvedValue({ id: 'pago-1', reservationId: 'reserva-1' });
    tx.reservationPayment.update.mockResolvedValue({ id: 'pago-1', reservationId: 'reserva-1', status: 'approved' });
    tx.reservationBus.findUnique.mockResolvedValue(reservation);
    tx.reservationBus.updateMany.mockResolvedValue({ count: 1 });
    tx.reservationSeatBus.count.mockResolvedValue(0);
  });
  it('rechaza crear un pago para una reserva PENDING vencida', async () => {
    db.reservationBus.findUnique.mockResolvedValue({ ...reservation, createdAt: new Date(Date.now()-16*60*1000) });
    await expect(repo.save({ reservationId: 'reserva-1', amount: 10, status: 'pending' }))
      .rejects.toThrow('La retención de 15 minutos venció');
    expect(db.reservationPayment.create).not.toHaveBeenCalled();
  });
  it('crear preferencia no marca la reserva como ACCEPTED', async () => {
    await repo.updatePreferenceId('pago-1', 'pref-1');
    expect(db.reservationPayment.update).toHaveBeenCalledWith({
      where: { id: 'pago-1' }, data: { preferenceId: 'pref-1' },
    });
  });
  it('pago rechazado no confirma la reserva', async () => {
    const result = await repo.updateStatus('pago-1', 'rejected');
    expect(result.uptereservation).toBeNull();
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });
  it('pago aprobado dentro de plazo confirma una sola vez', async () => {
    const result = await repo.updateStatus('pago-1', 'approved');
    expect(result.requiresReconciliation).toBe(false);
    expect(tx.reservationBus.updateMany).toHaveBeenCalledWith({
      where: { id: 'reserva-1', status: 'PENDING', used: { in: ['ACTIVE', 'UNUSED'] } },
      data: { status: 'ACCEPTED' },
    });
  });
  it('pago aprobado fuera de 15 minutos queda señalado para conciliación sin confirmar', async () => {
    tx.reservationBus.findUnique.mockResolvedValue({ ...reservation, createdAt: new Date(Date.now()-16*60*1000) });
    const result = await repo.updateStatus('pago-1', 'approved');
    expect(result.requiresReconciliation).toBe(true);
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
    expect(tx.reservationPayment.update).toHaveBeenCalledWith({ where: { id: 'pago-1' }, data: { status: 'approved' } });
  });
  it('conflictos de asientos impiden confirmar aunque el pago esté aprobado', async () => {
    tx.reservationSeatBus.count.mockResolvedValue(1);
    const result = await repo.updateStatus('pago-1', 'approved');
    expect(result.requiresReconciliation).toBe(true);
    expect(tx.reservationBus.updateMany).not.toHaveBeenCalled();
  });
});
