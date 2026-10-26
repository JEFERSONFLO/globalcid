import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { Prisma } from 'generated/prisma/client';

/** PENDING retiene el asiento hasta 15 minutos después de su creación. */
export const RESERVATION_BUS_HOLD_MS = 15 * 60 * 1000;

export function pendingBusHoldCutoff(now = new Date()): Date {
  return new Date(now.getTime() - RESERVATION_BUS_HOLD_MS);
}

export function parseReservationBusSeatIds(raw?: string): string[] {
  const ids = raw ? raw.split(',').map((value) => value.trim()) : [];
  if (ids.some((id) => !id)) {
    throw new BadRequestException('La lista de asientos contiene identificadores vacíos.');
  }
  if (new Set(ids).size !== ids.length) {
    throw new BadRequestException('La lista contiene asientos duplicados.');
  }
  return ids;
}

/**
 * Se ejecuta siempre dentro de prisma.$transaction.
 * Todos los escritores de ReservationBus bloquean la misma fila de salida
 * ANTES de leer ocupación y crear relaciones, serializando las ventas.
 */
export async function validateAndLockBusSeatReservation(
  tx: Prisma.TransactionClient,
  input: {
    busAvailabilityId: string;
    busId: string;
    routeId: string;
    seatIds: string[];
    companyId?: string;
    allowNoSeats?: boolean;
  },
) {
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT id FROM public."BusAvailability"
    WHERE id = ${input.busAvailabilityId}
    FOR UPDATE
  `;
  if (!locked.length) throw new NotFoundException('Salida programada no encontrada.');

  const departure = await tx.busAvailability.findUnique({
    where: { id: input.busAvailabilityId },
    select: {
      id: true,
      busId: true,
      routeId: true,
      price: true,
      encomiendaCost: true,
      available: true,
      status: true,
      endDate: true,
      companyTenantId: true,
      bus: { select: { status: true, companyId: true } },
    },
  });
  if (!departure) throw new NotFoundException('Salida programada no encontrada.');
  if (!departure.status || !departure.available || departure.endDate <= new Date()) {
    throw new ConflictException('La salida no está disponible para nuevas reservas.');
  }
  if (departure.bus.status !== 'ACTIVE') {
    throw new ConflictException('El bus no está activo para vender asientos.');
  }
  if (departure.busId !== input.busId || departure.routeId !== input.routeId ||
      departure.companyTenantId !== departure.bus.companyId ||
      (input.companyId && input.companyId !== departure.companyTenantId)) {
    throw new BadRequestException('La salida, el bus, la ruta o la empresa no coinciden.');
  }
  if (!input.seatIds.length && !input.allowNoSeats) {
    throw new BadRequestException('Debes seleccionar al menos un asiento.');
  }
  if (input.seatIds.length) {
    const validSeats = await tx.busSeat.findMany({
      where: { id: { in: input.seatIds }, busId: departure.busId, operationalStatus: 'ACTIVE' },
      select: { id: true },
    });
    if (validSeats.length !== input.seatIds.length) {
      throw new BadRequestException('Hay asientos inexistentes, ajenos al bus o fuera de servicio.');
    }
    const occupied = await tx.reservationSeatBus.findMany({
      where: {
        seatId: { in: input.seatIds },
        reservationBus: {
          busAvailabilityId: departure.id,
          used: { in: ['ACTIVE', 'UNUSED'] },
          OR: [
            { status: 'ACCEPTED' },
            { status: 'PENDING', createdAt: { gt: pendingBusHoldCutoff() } },
          ],
        },
      },
      select: { seatId: true },
    });
    if (occupied.length) {
      throw new ConflictException('Los asientos seleccionados ya están reservados en esta salida. Actualiza la disponibilidad.');
    }
  }
  return departure;
}

/** Ocupación por salida. Nunca usa BusSeat.bookingStatus como bloqueo global. */
export async function occupiedSeatsForBusDeparture(
  tx: Pick<Prisma.TransactionClient, 'reservationSeatBus'>,
  departureId: string,
): Promise<Set<string>> {
  const rows = await tx.reservationSeatBus.findMany({
    where: {
      reservationBus: {
        busAvailabilityId: departureId,
        used: { in: ['ACTIVE', 'UNUSED'] },
        OR: [
          { status: 'ACCEPTED' },
          { status: 'PENDING', createdAt: { gt: pendingBusHoldCutoff() } },
        ],
      },
    },
    select: { seatId: true },
  });
  return new Set(rows.map((row) => row.seatId));
}
