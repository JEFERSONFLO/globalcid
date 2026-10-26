import { RideStatus }  from 'generated/prisma/client';

export interface ReservationData {
    id: string;
    seatsReserved: number;
    route: {
        origin: string;
        originLat: number;
        originLng: number;
        destination: string;
        destinationLat: number;
        destinationLng: number;
        costPerSeat: number;
    };
    trip: {
        driver: {
            user: {
                first_name: string;
                last_name: string;
                latitude: number;
                longitude: number;
                account: {
                    phone: string;
                };
            };
        };
    };
}

export interface NotifyDetailsTripsDto {
    passengerId: string;
    reservationstatus: RideStatus;
    reservationData: ReservationData;
    totalPrice: number;
}
