export interface CurrentTripInterface {
    trip: string;
    status: "Available" | "InProgress" | "Completed" | "Canceled";
    time: string;
    pickup: string;
    destination: string;
    reservedSeats: number;
    seats: number;
    totalCost: number;
    estimatedTime?: string;
    vehicleType?: string;
    passengers?: Array<{
        name: string;
        phone: string;
        seats: number;
        fare: number;
        isBeingPickedUp?: boolean;
        address?: string;
        additionalInfo?: string;
    }>;
}