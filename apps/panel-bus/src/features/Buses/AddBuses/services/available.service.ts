import { api } from "../../../../services/axiosInstance";
import type {
    BusAvailabilityResponse,
    CreateAvailable, UpdateAvailables
} from "../interfaces/Available.interface";

export const CreateAvailables = async (data: CreateAvailable): Promise<any> => {
    try {
        const response = await api.post(
            "/comapany/reservation/bus/create/reservations/available",
            data
        );
        return response.data;
    } catch (error) {
        console.error("Error CreateAvailable:", error);
        throw error;
    }
};

export const FetchBusAvailable = async (page: number,
    limit: number,): Promise<
        BusAvailabilityResponse
    > => {
    try {
        const response = await api.get(
            `/comapany/reservation/bus/reservations/available?page=${page}&limit=${limit}`
        );
        return response.data;
    } catch (error) {
        console.error("Error FetchBusAvailable:", error);
        throw error;
    }
};

export const UpdateAvailable = async (id: string, data: UpdateAvailables) => {
    try {
        const response = await api.put(
            `/comapany/reservation/bus/edit/reservations/available/${id}`,
            data
        );
        return response.data;
    } catch (error) {
        console.error("Error UpdateAvailable:", error);
        throw error;
    }
};



export const DeleteAvailable = async (id: string) => {
    console.log("id", id)
    try {
        const response = await api.delete(`/comapany/reservation/bus/delete/reservations/available/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error DeleteAvailable:", error);
        throw error;
    }
};
