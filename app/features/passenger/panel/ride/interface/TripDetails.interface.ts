export interface TripDetailsResponse {
    trip: {
        id: string
        status: string
    },
    vehicle: {
        id: string;
        brand: string;
        model: string;
        plate: string;
        color: string;
    };
    driver: {
        id: string;
        fullName: string;
        rating: number | string;
        avatar: string;
        number: string;
    };
    route: {
        id: string;
        origin: string;
        destination: string;
        latorigin: number | string;
        longorigin: number | string;
        latdestination: number | string;
        longdestination: number | string;
        credits: number | string
        destinationAddress: string,
        destinationStreetName: string,
        originAddress: string,
        originStreetName: string,
        driverNotice: boolean

    };
    passenger: {
        idReservation: string;
        id: string;
        fullName: string;
        latitude: number | string;
        longitude: number | string;
        creditsUsed: number
        seats: number
    };
    reservation: {
        id: string
        seatsReserved: string
        status: string
        rating: string
        report: string
        outOfRange: boolean
    }
}
