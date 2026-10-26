export interface Changes {
    total: string;
    today?: string;
    active?: string;
    inactive?: string;
    suspended?: string;
    tripsToday?: string;
    week?: string;
    month?: string;
}

export interface UsersStats {
    total: number;
    today: number;
    active: number;
    inactive: number;
    changes: Changes;
}

export interface PassengersStats {
    total: number;
    tripsToday: number;
    changes: Changes;
}

export interface DriversStats {
    total: number;
    active: number;
    suspended: number;
    inactive: number;
    changes: Changes;
}

export interface TripsStats {
    total: number;
    today: number;
    week: number;
    month: number;
    changes: Changes;
}

export interface DashboardResponse {
    users: UsersStats;
    passengers: PassengersStats;
    drivers: DriversStats;
    trips: TripsStats;
}
