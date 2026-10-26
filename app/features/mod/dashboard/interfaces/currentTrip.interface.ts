
export interface CurrentTripInterface {
    trip: string
    id: string,
    passengerName: string;
    pickup: string;
    destination: string;
    fare: string;
    time: string;
    distance: string;
    rating: number;
    paymentMethod: string;
    estimatedArrival: string;
    passengerAvatar?: string;
    seats?: string;
    seatsAvailable?: string;
    status?: 'Available' | 'InProgress' | 'Completed' | 'Canceled';
    activeTripsCount?: string;
    totalCost?: string
    reservedSeats?: string
}



export interface CurrentTripData {
    id: string;               // ID del viaje
    pickup: string;           // origen
    destination: string;      // destino
    createdAt: Date;          // timestamp de creación
    status: 'Available' | 'InProgress' | 'Completed' | 'Canceled';
    totalSeats: number;
    reservedSeats: number;
    seatsAvailable: number;
}
