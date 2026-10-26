const db = {
  terminal: {
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    updateMany: jest.fn(),
    findFirst: jest.fn(),
    delete: jest.fn(),
  },
};
jest.mock('src/lib/prisma', () => ({ prisma: db }));
jest.mock('src/utils/admin-utils', () => ({
  AccountCompany: jest.fn().mockResolvedValue({ company: { id: 'empresa-1' } }),
}));

import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaPanelBusTerminalRepository } from './terminal.repository';

const repository = new PrismaPanelBusTerminalRepository();
const available = () => ({
  id: 'terminal-1', status: 'ACTIVE', departures: [], arrivals: [],
  cashRegisters: [], userAssignments: [],
});

describe('Terminales Bus — estados y borrado logico', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.terminal.findFirst.mockResolvedValue(available());
    db.terminal.updateMany.mockResolvedValue({ count: 1 });
    db.terminal.findMany.mockResolvedValue([]);
    db.terminal.count.mockResolvedValue(0);
  });

  it('lista y cuenta terminales no eliminadas exclusivamente de su empresa', async () => {
    await repository.terminales('admin-1', 1, 10);
    const where = { companyTenantId: 'empresa-1', status: { not: 'DELETED' } };
    expect(db.terminal.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where, select: expect.objectContaining({ status: true }),
    }));
    expect(db.terminal.count).toHaveBeenCalledWith({ where });
  });

  it('incluye eliminadas únicamente con filtro ALL y mantiene aislamiento por empresa', async () => {
    await repository.terminales('admin-1', 1, 5, 'ALL');
    const where = { companyTenantId: 'empresa-1' };
    expect(db.terminal.findMany).toHaveBeenCalledWith(expect.objectContaining({ where }));
    expect(db.terminal.count).toHaveBeenCalledWith({ where });
  });

  it('filtra DELETED desde PostgreSQL antes de paginar y contar', async () => {
    await repository.terminales('admin-1', 2, 5, 'DELETED');
    const where = { companyTenantId: 'empresa-1', status: 'DELETED' };
    expect(db.terminal.findMany).toHaveBeenCalledWith(expect.objectContaining({ where, skip: 5, take: 5 }));
    expect(db.terminal.count).toHaveBeenCalledWith({ where });
  });

  it('rechaza filtros no permitidos', async () => {
    await expect(repository.terminales('admin-1', 1, 5, 'CUALQUIERA'))
      .rejects.toThrow(BadRequestException);
    expect(db.terminal.findMany).not.toHaveBeenCalled();
  });

  it('crea terminal activa de la empresa autenticada', async () => {
    const dto = { nombre: 'Norte', direccion: 'Av. 1', distrito: 'Lima', telefono: '1234' };
    await repository.createterminal('admin-1', dto as never);
    expect(db.terminal.create).toHaveBeenCalledWith({ data: expect.objectContaining({
      name: 'Norte', companyTenantId: 'empresa-1', status: 'ACTIVE',
    }) });
  });

  it('solo edita terminales no eliminadas de la propia empresa', async () => {
    await repository.updateTerminal('admin-1', 'terminal-1', { name: 'Actualizada' });
    expect(db.terminal.updateMany).toHaveBeenCalledWith({
      where: { id: 'terminal-1', companyTenantId: 'empresa-1', status: { not: 'DELETED' } },
      data: { name: 'Actualizada' },
    });
  });

  it('rechaza editar terminal inexistente o eliminada', async () => {
    db.terminal.updateMany.mockResolvedValue({ count: 0 });
    await expect(repository.updateTerminal('admin-1', 'otra', { name: 'X' }))
      .rejects.toThrow(NotFoundException);
  });

  it('elimina lógicamente sin ejecutar delete físico', async () => {
    const result = await repository.deleteTerminal('admin-1', 'terminal-1');
    expect(result.status).toBe('DELETED');
    expect(result.deletedAt).toBeInstanceOf(Date);
    expect(db.terminal.updateMany).toHaveBeenCalledWith({
      where: { id: 'terminal-1', companyTenantId: 'empresa-1', status: { not: 'DELETED' } },
      data: { status: 'DELETED', deletedAt: expect.any(Date) },
    });
    expect(db.terminal.delete).not.toHaveBeenCalled();
  });

  it('rechaza archivar terminales con viajes futuros', async () => {
    db.terminal.findFirst.mockResolvedValue({ ...available(), departures: [{ id: 'viaje-1' }] });
    await expect(repository.deleteTerminal('admin-1', 'terminal-1'))
      .rejects.toThrow(ConflictException);
    expect(db.terminal.updateMany).not.toHaveBeenCalled();
  });

  it('rechaza archivar terminales con cajas o asignaciones activas', async () => {
    db.terminal.findFirst.mockResolvedValue({ ...available(), cashRegisters: [{ id: 'caja' }] });
    await expect(repository.deleteTerminal('admin-1', 'terminal-1'))
      .rejects.toThrow(ConflictException);
    db.terminal.findFirst.mockResolvedValue({ ...available(), userAssignments: [{ id: 'asignacion' }] });
    await expect(repository.deleteTerminal('admin-1', 'terminal-1'))
      .rejects.toThrow(ConflictException);
  });

  it('no elimina terminales de otras empresas, inexistentes o ya archivadas', async () => {
    db.terminal.findFirst.mockResolvedValue(null);
    await expect(repository.deleteTerminal('admin-1', 'terminal-2'))
      .rejects.toThrow(NotFoundException);
    expect(db.terminal.updateMany).not.toHaveBeenCalled();
  });

  it('desactiva una terminal libre conservando deletedAt null', async () => {
    await repository.changeStatus('admin-1', 'terminal-1', 'INACTIVE');
    expect(db.terminal.updateMany).toHaveBeenCalledWith({
      where: { id: 'terminal-1', companyTenantId: 'empresa-1', status: { not: 'DELETED' } },
      data: { status: 'INACTIVE', deletedAt: null },
    });
  });

  it('no desactiva terminal con operaciones vigentes', async () => {
    db.terminal.findFirst.mockResolvedValue({ ...available(), arrivals: [{ id: 'viaje' }] });
    await expect(repository.changeStatus('admin-1', 'terminal-1', 'INACTIVE'))
      .rejects.toThrow(ConflictException);
    expect(db.terminal.updateMany).not.toHaveBeenCalled();
  });

  it('reactiva una terminal INACTIVE, nunca una DELETED', async () => {
    await repository.changeStatus('admin-1', 'terminal-1', 'ACTIVE');
    expect(db.terminal.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ status: { not: 'DELETED' } }),
      data: { status: 'ACTIVE', deletedAt: null },
    }));
    db.terminal.updateMany.mockResolvedValue({ count: 0 });
    await expect(repository.changeStatus('admin-1', 'terminal-1', 'ACTIVE'))
      .rejects.toThrow(NotFoundException);
  });
});
