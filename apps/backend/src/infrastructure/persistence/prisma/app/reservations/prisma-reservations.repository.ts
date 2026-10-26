import { Injectable } from '@nestjs/common';
import { StatusTrip } from 'generated/prisma/client';
import { UserForReservationSelect } from '../../selects/reservation.select';
import { DriverForReservationSelect } from '../../selects/driver.select';
import { SeatForReservationSelect } from '../../selects/seat.select';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaReservationsRepository {

    async findUserForReservation(accountId: string) {
        return prisma.account.findFirst({
            where: { id: accountId },
            select: UserForReservationSelect,
        });
    }
    async findDriverForReservation(driverId: string) {
        return prisma.driverProfile.findFirst({
            where: { id: driverId },
            select: DriverForReservationSelect,
        });
    }

    async findSeatsByVehicle(vehicleId: string) {
        return prisma.seat.findMany({
            where: { vehicleId },
            select: SeatForReservationSelect,
        });
    }

    /*    async createAndFindAvailableTrip(driverId: string) {
           // Crear un trip nuevo
           await prisma.trip.create({
               data: { driverId, status: StatusTrip.Available },
               select: UserForReservationSelect, // opcional si quieres traer campos
           });
   
           // Buscar trip disponible
           const trip = await prisma.trip.findFirst({
               where: { driverId, status: StatusTrip.Available },
               select: UserForReservationSelect,
           });
   
           return trip;
       } */

    async createReservation(tripId: string, passengerId: string, seatsReserved: number) {
        return prisma.reservation.create({
            data: {
                tripId,
                passengerId,
                seatsReserved,
            },
        });
    }
    async associateFreeTripWithTrip(freeTripId: string, tripId: string) {
        return prisma.freeTrip.update({
            where: { id: freeTripId },
            data: { tripId },
        });
    }

    async findActiveFcmTokenByAccountId(accountId: string) {
        const session = await prisma.session.findFirst({
            where: { account_id: accountId, AND: { is_active: true } },
            select: { token: true },
        });

        return session?.token || null;
    }
    async markSeatsAsReserved(seatIds: string[]) {
        return prisma.seat.updateMany({
            where: { id: { in: seatIds } },
            data: { isAvailable: false },
        });
    }
}
