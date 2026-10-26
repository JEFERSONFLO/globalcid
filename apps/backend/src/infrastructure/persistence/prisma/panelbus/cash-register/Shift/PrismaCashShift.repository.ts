import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';
import {
  AddCashMovementDto,
  CloseCashShiftDto,
  OpenCashShiftDto,
} from 'src/aplication/dtos/panelbus/cash-register/shift/cash-shift.dto';

// Only manual cash movements are counted at this stage. Existing ticket/payment
// records must NOT be guessed into a shift until cashier checkout is integrated.
const cents = (value: unknown): number => {
  const normalized = String(value);
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(normalized);
  if (!match) throw new BadRequestException('Importe monetario inválido');
  const whole = Number(match[1]);
  const fractional = Number((match[2] || '').padEnd(2, '0'));
  const sum = whole * 100 + fractional;
  if (!Number.isSafeInteger(sum)) throw new BadRequestException('Importe fuera de rango');
  return sum;
};
const soles = (value: number) => (value / 100).toFixed(2);
const signedCents = (value: unknown) => {
  const normalized = String(value);
  return normalized.startsWith('-') ? -cents(normalized.slice(1)) : cents(normalized);
};

@Injectable()
export class PrismaCashShiftRepository {
  private async accessibleCash(accountId: string, cashRegisterId: string) {
    const company = await AccountCompany(accountId);
    const cash = await prisma.cashRegister.findFirst({
      where: {
        id: cashRegisterId,
        terminal: { companyTenantId: company.company.id },
      },
      select: {
        id: true,
        name: true,
        code: true,
        isActive: true,
        terminal: { select: { id: true, name: true, status: true } },
      },
    });
    if (!cash) throw new ForbiddenException('La caja no pertenece a tu empresa o no existe.');
    return cash;
  }

  private summary(shift: {
    id: string;
    cashRegisterId: string;
    status: string;
    openedAt: Date;
    closedAt: Date | null;
    openingAmount: unknown;
    countedAmount: unknown;
    expectedAtClose: unknown;
    differenceAmount: unknown;
    movements: Array<{ id: string; type: string; amount: unknown; concept: string; createdAt: Date }>;
  }) {
    const incomes = shift.movements.reduce((sum, m) => sum + (m.type === 'IN' ? cents(m.amount) : 0), 0);
    const expenses = shift.movements.reduce((sum, m) => sum + (m.type === 'OUT' ? cents(m.amount) : 0), 0);
    return {
      id: shift.id,
      cashRegisterId: shift.cashRegisterId,
      status: shift.status,
      openedAt: shift.openedAt,
      closedAt: shift.closedAt,
      openingAmount: soles(cents(shift.openingAmount)),
      manualIncome: soles(incomes),
      manualExpense: soles(expenses),
      expectedManualCash: soles(cents(shift.openingAmount) + incomes - expenses),
      countedAmount: shift.countedAmount == null ? null : soles(cents(shift.countedAmount)),
      expectedAtClose: shift.expectedAtClose == null ? null : soles(cents(shift.expectedAtClose)),
      differenceAmount: shift.differenceAmount == null ? null : soles(signedCents(shift.differenceAmount)),
      movements: shift.movements.map((m) => ({
        id: m.id, type: m.type, amount: soles(cents(m.amount)), concept: m.concept, createdAt: m.createdAt,
      })),
      reconciliationScope: 'MANUAL_ONLY',
    };
  }

  async current(accountId: string, cashRegisterId: string) {
    await this.accessibleCash(accountId, cashRegisterId);
    const shift = await prisma.cashShift.findFirst({
      where: { cashRegisterId, status: 'OPEN' },
      include: { movements: { orderBy: { createdAt: 'desc' } } },
    });
    return shift ? this.summary(shift) : null;
  }

  async history(accountId: string, cashRegisterId: string) {
    await this.accessibleCash(accountId, cashRegisterId);
    const shifts = await prisma.cashShift.findMany({
      where: { cashRegisterId },
      orderBy: { openedAt: 'desc' },
      take: 20,
      include: { movements: { orderBy: { createdAt: 'desc' } } },
    });
    return shifts.map((shift) => this.summary(shift));
  }

  async open(accountId: string, dto: OpenCashShiftDto) {
    const cash = await this.accessibleCash(accountId, dto.cashRegisterId);
    if (!cash.isActive || cash.terminal.status !== 'ACTIVE') {
      throw new ConflictException('La caja y su terminal deben estar activas.');
    }
    cents(dto.openingAmount);
    try {
      const shift = await prisma.cashShift.create({
        data: {
          cashRegisterId: dto.cashRegisterId,
          openedById: accountId,
          openingAmount: dto.openingAmount,
          openLock: 'OPEN',
          status: 'OPEN',
        },
        include: { movements: true },
      });
      return this.summary(shift);
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'code' in e && e.code === 'P2002') {
        throw new ConflictException('Esta caja ya tiene un turno abierto.');
      }
      throw e;
    }
  }

  private async scopedShift(accountId: string, shiftId: string) {
    const shift = await prisma.cashShift.findUnique({ where: { id: shiftId } });
    if (!shift) throw new NotFoundException('Turno no encontrado.');
    await this.accessibleCash(accountId, shift.cashRegisterId);
    return shift;
  }

  async addMovement(accountId: string, shiftId: string, dto: AddCashMovementDto) {
    const shift = await this.scopedShift(accountId, shiftId);
    if (shift.status !== 'OPEN') throw new ConflictException('El turno ya está cerrado.');
    const amount = cents(dto.amount);
    if (amount <= 0) throw new BadRequestException('El movimiento debe ser mayor a cero.');
    const concept = dto.concept.trim();
    if (concept.length < 3) throw new BadRequestException('Especifica el motivo del movimiento.');

    try {
      return await prisma.$transaction(async (tx) => {
        // Write the parent record first to synchronize against concurrent close.
        const touched = await tx.cashShift.updateMany({
          where: { id: shiftId, status: 'OPEN' },
          data: { updatedAt: new Date() },
        });
        if (!touched.count) throw new ConflictException('El turno ya está cerrado.');
        return tx.cashMovement.create({
          data: { cashShiftId: shiftId, type: dto.type, amount: dto.amount, concept, recordedById: accountId },
        });
      });
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'code' in e && e.code === 'P2034') {
        throw new ConflictException('La caja cambió mientras registrabas el movimiento. Reintenta.');
      }
      throw e;
    }
  }

  async close(accountId: string, shiftId: string, dto: CloseCashShiftDto) {
    const existing = await this.scopedShift(accountId, shiftId);
    if (existing.status !== 'OPEN') throw new ConflictException('El turno ya está cerrado.');
    const counted = cents(dto.countedAmount);
    try {
      const closed = await prisma.$transaction(async (tx) => {
        // Serializes all manual movements and closing on the same shift row.
        const touched = await tx.cashShift.updateMany({
          where: { id: shiftId, status: 'OPEN' },
          data: { updatedAt: new Date() },
        });
        if (!touched.count) throw new ConflictException('El turno ya está cerrado.');
        const current = await tx.cashShift.findUniqueOrThrow({
          where: { id: shiftId },
          include: { movements: { orderBy: { createdAt: 'desc' } } },
        });
        const initial = cents(current.openingAmount);
        const expected = current.movements.reduce((total, m) => {
          const n = cents(m.amount);
          return total + (m.type === 'IN' ? n : -n);
        }, initial);
        if (expected < 0) {
          throw new BadRequestException('El efectivo esperado es negativo. Revisa los movimientos antes del cierre.');
        }
        const difference = counted - expected;
        return tx.cashShift.update({
          where: { id: shiftId },
          data: {
            status: 'CLOSED',
            openLock: null,
            closedAt: new Date(),
            closedById: accountId,
            countedAmount: soles(counted),
            expectedAtClose: soles(expected),
            differenceAmount: soles(difference),
          },
          include: { movements: { orderBy: { createdAt: 'desc' } } },
        });
      });
      return this.summary(closed);
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'code' in e && e.code === 'P2034') {
        throw new ConflictException('El turno recibió cambios simultáneos. Actualiza y reintenta.');
      }
      throw e;
    }
  }
}
