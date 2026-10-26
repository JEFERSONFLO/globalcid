import { RideStatus } from 'generated/prisma/client';

export interface GoingToPickup {
    reservationId: string;
    goingto: RideStatus;
}
