import { PostUseCase } from './post.use-case';

describe('ReservationBus — recuperación sin reenvío de factura', () => {
  it('consulta únicamente el repositorio; no crea pagos ni invoca FAT', async () => {
    const repo = { recuperarVentaCaja: jest.fn().mockResolvedValue({ reservationId: 'reserva-1', invoiceStatus: 'UNVERIFIED' }) };
    const uc = new PostUseCase(repo as never, {} as never, {} as never);
    const invoice = jest.spyOn(uc, 'crearFactura');
    const result = await uc.recuperarVentaCaja('cajero-1', 'reserva-1');
    expect(result.invoiceStatus).toBe('UNVERIFIED');
    expect(repo.recuperarVentaCaja).toHaveBeenCalledWith('cajero-1', 'reserva-1');
    expect(invoice).not.toHaveBeenCalled();
  });
});
