import type { Meta } from "../../../../interfaces/Meta.interface";
import { api } from "../../../../services/axiosInstance";

export interface CreateRouteDto {
    name: string;
    origin: string;
    originLat?: number;
    originLng?: number;
    destination: string;
    destinationLat?: number;
    destinationLng?: number;
    distanceKm?: number;
    estimatedTime?: number;
    costPerSeat?: number;
    active?: boolean;
    tripMode: "RESERVED" | "QUICK" | "BOTH"
}
export interface CreateRoutesDto {
    routes: CreateRouteDto[];
}

export interface UpdateRouteDto {
    name?: string;
    origin?: string;
    originLat?: number;
    originLng?: number;
    destination?: string;
    destinationLat?: number;
    destinationLng?: number;
    distanceKm?: number;
    estimatedTime?: number;
    costPerSeat?: number;
    active?: boolean;
    tripMode?: "RESERVED" | "QUICK" | "BOTH";
}

export interface ToggleRouteStatusDto {
    active: boolean;
}
export interface RouteResponse {
    data: Route[]
    meta: Meta
}
export interface Route {
    id: string;
    name: string;
    origin: string;
    originLat: number | null;
    originLng: number | null;
    destination: string;
    destinationLat: number | null;
    destinationLng: number | null;
    costPerSeat: number;
    active: boolean;
    tripMode: "RESERVED" | "QUICK" | "BOTH"
    allowBoth: boolean;
    _count: { driverLinks: number };
}

export interface RouteFilters {
    search?: string;
    origin?: string;
    destination?: string;
    tripMode?: Route["tripMode"];
    hasDriver?: boolean;
}



export const createRoute = async (data: CreateRoutesDto) => {
    try {
        console.log("datos que se enviaran", JSON.stringify(data, null, 2))
        const response = await api.post("admin/route", data);
        console.log("rutas", response)
        return response.data;
    } catch (error) {
        console.error("Error createRoute:", error);
        throw error;
    }
};

export const updateRoute = async (data: UpdateRouteDto, id: string) => {
    try {
        const response = await api.patch(`/admin/route/${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Error updateRoute:", error);
        throw error;
    }
};

export const statusRoute = async (data: ToggleRouteStatusDto, id: string) => {
    try {
        const response = await api.patch(`/admin/route/${id}/status`, data);
        return response.data;
    } catch (error) {
        console.error("Error statusRoute:", error);
        throw error;
    }
};
export const routesAll = async (page: number,
    limit: number, filters: RouteFilters = {}): Promise<RouteResponse> => {
    try {
        const response = await api.get('/admin/route/all', {
            params: { page, limit, ...filters },
        });
        return response.data;
    } catch (error) {
        console.error("Error routesAll:", error);
        throw error;
    }
};

export interface UpdateRadiusDto {
    RADIUS_METERS: number
}

export const updateRadius = async (data: UpdateRadiusDto) => {
    try {
        const response = await api.patch(`/admin/user/radius`, data);
        return response.data;
    } catch (error) {
        console.error("Error routesAll:", error);
        throw error;
    }
}
export interface RadiusResponse {
    RADIUS_METERS: number
}
export const getRadius = async (): Promise<RadiusResponse> => {
    try {
        const response = await api.get(`/admin/user/radius`);
        console.log("datos de radio", response.data)
        return response.data;
    } catch (error) {
        console.error("Error getRadius:", error);
        throw error;
    }
}
