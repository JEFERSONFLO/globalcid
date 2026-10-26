import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TerminalStatus } from 'generated/prisma/client';
import { CreateTerminalDto, UpdateTerminalDto } from 'src/aplication/dtos/admin/terminal.dto';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaPanelBusTerminalRepository {
  async terminales(adminId: string, page: number, limit: number, status?: string) {
    // Sin filtro se mantiene la respuesta operativa anterior (sin archivadas).
    // La pantalla administrativa usa ALL para incluir también las DELETED.
    if (status && !['ALL', 'ACTIVE', 'INACTIVE', 'DELETED'].includes(status)) {
      throw new BadRequestException('Filtro de estado de terminal no permitido.');
    }
    const admin = await AccountCompany(adminId);
    const skip = (page - 1) * limit;
    const where: Prisma.TerminalWhereInput = { companyTenantId: admin.company.id };
    if (status !== 'ALL') {
      where.status = status ? (status as TerminalStatus) : { not: TerminalStatus.DELETED };
    }
    const [data, total] = await Promise.all([
      prisma.terminal.findMany({
        where,
        select: {
          id: true,
          name: true,
          city: true,
          address: true,
          phone: true,
          status: true,
          createdAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.terminal.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, lastPage: Math.ceil(total / limit) },
    };
  }

  async createterminal(adminId: string, data: CreateTerminalDto) {
    const admin = await AccountCompany(adminId);
    return prisma.terminal.create({
      data: {
        name: data.nombre,
        address: data.direccion,
        city: data.distrito,
        phone: data.telefono,
        companyTenantId: admin.company.id,
        status: TerminalStatus.ACTIVE,
      },
    });
  }

  async updateTerminal(adminId: string, terminalId: string, data: UpdateTerminalDto) {
    const admin = await AccountCompany(adminId);
    const result = await prisma.terminal.updateMany({
      where: {
        id: terminalId,
        companyTenantId: admin.company.id,
        status: { not: TerminalStatus.DELETED },
      },
      data,
    });
    if (result.count !== 1) throw new NotFoundException('Terminal no encontrada.');
    return result;
  }

  // No archivamos ni desactivamos una terminal con operaciones vigentes.
  // Los registros historicos permanecen relacionados con la terminal.
  private async assertNoActiveOperations(terminalId: string, companyId: string) {
    const now = new Date();
    const terminal = await prisma.terminal.findFirst({
      where: {
        id: terminalId,
        companyTenantId: companyId,
        status: { not: TerminalStatus.DELETED },
      },
      select: {
        id: true,
        status: true,
        departures: {
          where: { status: true, endDate: { gte: now } },
          select: { id: true },
          take: 1,
        },
        arrivals: {
          where: { status: true, endDate: { gte: now } },
          select: { id: true },
          take: 1,
        },
        cashRegisters: {
          where: { isActive: true },
          select: { id: true },
          take: 1,
        },
        userAssignments: {
          where: { isActive: true },
          select: { id: true },
          take: 1,
        },
      },
    });
    if (!terminal) throw new NotFoundException('Terminal no encontrada.');
    if (
      terminal.departures.length > 0 || terminal.arrivals.length > 0 ||
      terminal.cashRegisters.length > 0 || terminal.userAssignments.length > 0
    ) {
      throw new ConflictException(
        'La terminal tiene viajes futuros, cajas activas o asignaciones activas. Resuélvelas antes de desactivarla o eliminarla.',
      );
    }
    return terminal;
  }

  async changeStatus(adminId: string, terminalId: string, status: 'ACTIVE' | 'INACTIVE') {
    if (status !== TerminalStatus.ACTIVE && status !== TerminalStatus.INACTIVE) {
      throw new BadRequestException('Estado de terminal no permitido.');
    }
    const admin = await AccountCompany(adminId);
    if (status === TerminalStatus.INACTIVE) {
      await this.assertNoActiveOperations(terminalId, admin.company.id);
    }
    const updated = await prisma.terminal.updateMany({
      where: {
        id: terminalId,
        companyTenantId: admin.company.id,
        status: { not: TerminalStatus.DELETED },
      },
      data: { status, deletedAt: null },
    });
    if (updated.count !== 1) throw new NotFoundException('Terminal no encontrada.');
    return { success: true, status };
  }

  async deleteTerminal(adminId: string, terminalId: string) {
    const admin = await AccountCompany(adminId);
    await this.assertNoActiveOperations(terminalId, admin.company.id);
    const deletedAt = new Date();
    const updated = await prisma.terminal.updateMany({
      where: {
        id: terminalId,
        companyTenantId: admin.company.id,
        status: { not: TerminalStatus.DELETED },
      },
      data: { status: TerminalStatus.DELETED, deletedAt },
    });
    if (updated.count !== 1) throw new NotFoundException('Terminal no encontrada.');
    return { success: true, status: TerminalStatus.DELETED, deletedAt };
  }
}
