import { PostUseCase } from './post.use-case';

const db = { facturaReservation: jest.fn() };
const uc = new PostUseCase(db as never, {} as never, {} as never);
const payload = { datafactura: { tipo_comprobante: '03' } } as never;

describe('ReservationBus — cobro en caja vs. emisión de comprobante', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.facturaReservation.mockResolvedValue({ reservation: { id: 'reserva-1', status: 'ACCEPTED' } });
  });

  it('devuelve el ID y la confirmación si el facturador emite el comprobante', async () => {
    const issue = jest.spyOn(uc, 'crearFactura').mockResolvedValue({
      status: 'success', numero_comprobante: 'B001-123', print: { a4: 'a4', ticket: 'tk' },
    });
    const result = await uc.facturaReservation('cajero-1', payload);
    expect(result).toEqual(expect.objectContaining({
      status: 'success', reservationId: 'reserva-1', reservationStatus: 'ACCEPTED',
      invoiceStatus: 'ISSUED',
    }));
    expect(issue).toHaveBeenCalledTimes(1);
  });

  it('si falla el servicio externo NO pierde la reserva ni reporta que el cobro falló', async () => {
    jest.spyOn(uc, 'crearFactura').mockRejectedValue(new Error('timeout'));
    const result = await uc.facturaReservation('cajero-1', payload);
    expect(result).toEqual(expect.objectContaining({
      status: 'partial', reservationId: 'reserva-1', reservationStatus: 'ACCEPTED',
      invoiceStatus: 'REVIEW', print: null,
    }));
    expect(db.facturaReservation).toHaveBeenCalledTimes(1);
  });

  it('respuesta externa no exitosa conserva estado de venta cobrada y marca revisión', async () => {
    jest.spyOn(uc, 'crearFactura').mockResolvedValue({ status: 'error', message: 'error de emisión' });
    const result = await uc.facturaReservation('cajero-1', payload);
    expect(result.status).toBe('partial');
    expect(result.invoiceStatus).toBe('REVIEW');
  });
});
