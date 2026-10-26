
export type Reservation = {
    idDriver: string;
    idTrip?: string;
    seats: Array<{
        seatIndex: number;
        position: string;
    }>;
    paymentMethod?: string;
    comment?: string;
    origin: {
        lat: number;
        lng: number;
    };
    destination: {
        lat: number;
        lng: number;
    };
};
