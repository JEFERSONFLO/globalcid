export interface Driver {
    name: string;
    rating: number;
    avatar: string;
    phone: string;
}

export interface Vehicle {
    model: string;
    color: string;
    plate: string;
}

export interface Trip {
    origin: string;
    destination: string;
    credits: number;
}

export interface Ride {
    driver: Driver;
    vehicle: Vehicle;
    trip: Trip;
}
