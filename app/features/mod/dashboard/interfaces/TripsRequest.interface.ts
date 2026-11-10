export interface TripRequestInterface {
    id: string;
    passengerName: string;
    pickup: string;
    destination: string;
    fare: string;
    time: string;
    distance: string;
    rating: number;
    paymentMethod: string;
    estimatedArrival: string;
    passengerAvatar?: string
    createdAt: string
    expiresAt?: string
}
