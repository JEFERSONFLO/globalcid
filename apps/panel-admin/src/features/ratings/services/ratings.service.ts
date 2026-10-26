import { api } from "../../../services/axiosInstance";

export const RatingsService = async (): Promise<TripResponseItem[]> => {
    try {
        const response = await api.get(`/admin/user/ratings`);
        console.log("respuesta de user logeado", response.data)
        return response.data;
    } catch (error) {
        console.error("Error fetching  users:", error);
        throw error;
    }
};



export interface TripResponseItem {
    Trip: RatingItem;
}

export interface RatingItem {
    id: string;
    rating: number;
    driver: Driver;
    reservations: Reservation[];
}

export interface Driver {
    id: string;
    alias: string;
    avatar: string;
    driverScore: DriverScore;
}

export interface DriverScore {
    id: string;
    currentScore: number;
}

export interface Reservation {
    rating: number;
    passenger: Passenger;
    route: Route;
}
export interface Route {
    id: string
    name: string
}
export interface Passenger {
    id: string
    first_name: string;
    last_name: string;
    avatar: string;
    passengerScore: PassengerScoreItem[];
}

export interface PassengerScoreItem {
    currentScore: number;
}
