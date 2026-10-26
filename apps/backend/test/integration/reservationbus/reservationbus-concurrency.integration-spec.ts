import { randomUUID } from 'node:crypto';
import { ConflictException } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';
import { Pool } from 'pg';
import {
  validateAndLockBusSeatReservation,
  occupiedSeatsForBusDeparture,
} from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';

/**
 * Exclusivamente globalcid_test. Crea y destruye sus propias entidades.
 * No importa src/lib/prisma, ya que abre una conexión antes de verificar la BD.
 */
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('REFUSED: DATABASE_URL ausente.');
const parsed = new URL(databaseUrl);
if (!['postgresql:', 'postgres:'].includes(parsed.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) ||
    parsed.pathname !== '/globalcid_test') {
  throw new Error('REFUSED: la prueba solo puede conectarse a PostgreSQL local/globalcid_test.');
}

const pool = new Pool({ connectionString: databaseUrl, max: 5 });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

type Fixture = {
  companyId: string;
  routeId: string;
  layoutId: string;
  floorId: string;
  svgSeatId: string;
  busId: string;
  seatId: string;
};
let fixture: Fixture | undefined;

async function assertTestDatabase() {
  const rows = await prisma.$queryRaw<Array<{ database: string }>>`
    SELECT current_database() AS database
  `;
  if (rows[0]?.database !== 'globalcid_test') {
    throw new Error('REFUSED: la conexión real no apunta a globalcid_test.');
  }
}

async function makeDeparture() {
  if (!fixture) throw new Error('Falta fixture de prueba.');
  await assertTestDatabase();
  return prisma.busAvailability.create({
    data: {
      busId: fixture.busId,
      routeId: fixture.routeId,
      companyTenantId: fixture.companyId,
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 25 * 60 * 60 * 1000),
      departureTime: '15:00',
      durationMinutes: '60',
      arrivalTime: '16:00',
      status: true,
      available: true,
      price: 10,
    },
  });
}

async function book(departureId: string, createdAt?: Date) {
  if (!fixture) throw new Error('Falta fixture de prueba.');
  const f = fixture;
  return prisma.$transaction(async (tx) => {
    await validateAndLockBusSeatReservation(tx, {
      busAvailabilityId: departureId,
      busId: f.busId,
      routeId: f.routeId,
      companyId: f.companyId,
      seatIds: [f.seatId],
    });
    return tx.reservationBus.create({
      data: {
        busAvailabilityId: departureId,
        busId: f.busId,
        routeId: f.routeId,
        seatsReserved: 1,
        status: 'PENDING',
        used: 'ACTIVE',
        ...(createdAt ? { createdAt } : {}),
        reservedSeats: { create: [{ seatId: f.seatId }] },
      },
    });
  }, { timeout: 15000 });
}

describe('ReservationBus — concurrencia real de PostgreSQL (solo globalcid_test)', () => {
  jest.setTimeout(35000);

  beforeAll(async () => {
    await assertTestDatabase();
    const tag = randomUUID();
    const company = await prisma.companyTenant.create({ data: { name: `reservationbus-test-${tag}` } });
    fixture = { companyId: company.id } as Fixture;
    const route = await prisma.route.create({
      data: { name: `Ruta test ${tag}`, origin: 'Origen test', destination: 'Destino test' },
    });
    fixture.routeId = route.id;
    const layout = await prisma.svgLayout.create({
      data: {
        key: `reservationbus-test-${tag}`,
        name: 'Layout prueba reserva',
        description: 'Solo globalcid_test',
        seats: '1', vehicleTypes: 'bus', floor: '1',
      },
    });
    fixture.layoutId = layout.id;
    const floor = await prisma.svgFloor.create({
      data: { layoutId: layout.id, floor: 1, svgKey: `test-${tag}.svg`, viewBox: '0 0 100 100' },
    });
    fixture.floorId = floor.id;
    const svgSeat = await prisma.svgSeat.create({
      data: { floorId: floor.id, svgSeatId: 'seat-1', label: '1' },
    });
    fixture.svgSeatId = svgSeat.id;
    const bus = await prisma.bus.create({
      data: {
        companyId: company.id, routeId: route.id, svgLayoutId: layout.id,
        name: 'Bus prueba', model: 'Prueba', plate: `TEST-${tag}`,
        floors: 1, seatsTotal: 1, status: 'ACTIVE',
      },
    });
    fixture.busId = bus.id;
    const seat = await prisma.busSeat.create({
      data: { busId: bus.id, svgSeatId: svgSeat.id, name: '1', operationalStatus: 'ACTIVE' },
    });
    fixture.seatId = seat.id;
  });

  afterAll(async () => {
    try {
      if (fixture?.companyId) {
        await assertTestDatabase();
        if (fixture.busId) {
          const reservations = await prisma.reservationBus.findMany({
            where: { busAvailability: { busId: fixture.busId } }, select: { id: true },
          });
          const reservationIds = reservations.map((r) => r.id);
          if (reservationIds.length) {
            await prisma.reservationSeatBus.deleteMany({ where: { reservationBusId: { in: reservationIds } } });
            await prisma.reservationBus.deleteMany({ where: { id: { in: reservationIds } } });
          }
          await prisma.busAvailability.deleteMany({ where: { busId: fixture.busId } });
          await prisma.busSeat.deleteMany({ where: { busId: fixture.busId } });
          await prisma.bus.delete({ where: { id: fixture.busId } });
        }
        if (fixture.svgSeatId) await prisma.svgSeat.delete({ where: { id: fixture.svgSeatId } });
        if (fixture.floorId) await prisma.svgFloor.delete({ where: { id: fixture.floorId } });
        if (fixture.layoutId) await prisma.svgLayout.delete({ where: { id: fixture.layoutId } });
        if (fixture.routeId) await prisma.route.delete({ where: { id: fixture.routeId } });
        await prisma.companyTenant.delete({ where: { id: fixture.companyId } });
      }
    } finally {
      try {
        await prisma.$disconnect();
      } finally {
        await pool.end();
      }
    }
  });

  it('solo una de dos reservas simultáneas obtiene el mismo asiento en la misma salida', async () => {
    if (!fixture) throw new Error('Falta fixture');
    const f = fixture;
    const departure = await makeDeparture();
    let releaseFirst!: () => void;
    let signalFirstLock!: () => void;
    let failFirstLock!: (reason: unknown) => void;
    const firstLocked = new Promise<void>((resolve, reject) => {
      signalFirstLock = resolve;
      failFirstLock = reject;
    });
    const release = new Promise<void>((resolve) => { releaseFirst = resolve; });

    const first = prisma.$transaction(async (tx) => {
      await validateAndLockBusSeatReservation(tx, {
        busAvailabilityId: departure.id,
        busId: f.busId, routeId: f.routeId, companyId: f.companyId, seatIds: [f.seatId],
      });
      signalFirstLock();
      await release;
      return tx.reservationBus.create({
        data: {
          busAvailabilityId: departure.id, busId: f.busId, routeId: f.routeId,
          seatsReserved: 1, status: 'PENDING', used: 'ACTIVE',
          reservedSeats: { create: [{ seatId: f.seatId }] },
        },
      });
    }, { timeout: 15000 }).catch((error: unknown) => {
      failFirstLock(error);
      throw error;
    });

    await firstLocked;
    let secondFinished = false;
    const second = book(departure.id).finally(() => { secondFinished = true; });
    try {
      // La segunda transacción debe esperar al FOR UPDATE de la primera.
      await new Promise<void>((resolve) => setTimeout(resolve, 100));
      expect(secondFinished).toBe(false);
    } finally {
      releaseFirst();
    }
    const [firstResult, secondResult] = await Promise.allSettled([first, second]);
    expect(firstResult.status).toBe('fulfilled');
    expect(secondResult.status).toBe('rejected');
    if (secondResult.status === 'rejected') {
      expect(secondResult.reason).toBeInstanceOf(ConflictException);
    }
    expect(await prisma.reservationSeatBus.count({
      where: { seatId: f.seatId, reservationBus: { busAvailabilityId: departure.id } },
    })).toBe(1);
  });

  it('un PENDING de más de 15 minutos libera el asiento de esa salida', async () => {
    if (!fixture) throw new Error('Falta fixture');
    const departure = await makeDeparture();
    await book(departure.id, new Date(Date.now() - 16 * 60 * 1000));
    const next = await book(departure.id);
    expect(next.status).toBe('PENDING');
    const occupied = await occupiedSeatsForBusDeparture(prisma, departure.id);
    expect(occupied.has(fixture.seatId)).toBe(true);
    expect(await prisma.reservationSeatBus.count({
      where: { seatId: fixture.seatId, reservationBus: { busAvailabilityId: departure.id } },
    })).toBe(2); // histórico vencido + retención nueva
  });

  it('un asiento puede reservarse en dos salidas diferentes', async () => {
    const firstDeparture = await makeDeparture();
    const secondDeparture = await makeDeparture();
    await book(firstDeparture.id);
    await expect(book(secondDeparture.id)).resolves.toMatchObject({ status: 'PENDING' });
  });

  it('una reserva ACCEPTED mantiene el asiento ocupado aunque tenga más de 15 minutos', async () => {
    const departure = await makeDeparture();
    const reservation = await book(departure.id, new Date(Date.now() - 16 * 60 * 1000));
    await prisma.reservationBus.update({ where: { id: reservation.id }, data: { status: 'ACCEPTED' } });
    await expect(book(departure.id)).rejects.toBeInstanceOf(ConflictException);
  });
});
