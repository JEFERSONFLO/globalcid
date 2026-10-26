import { api } from "../../../../services/axiosInstance";
import type { CreateDriver, DriverResponse, UpdateDriver } from "../types/drivet.type";


export const fetchAllDrivers = async (): Promise<DriverResponse[]> => {
    try {
        const response = await api.get("/company/chofer/all");
        return response.data;
    } catch (error) {
        console.error("Error fetching all users:", error);
        throw error;
    }
};

export const createDriver = async (data: CreateDriver) => {
    try {
        const response = await api.post("/company/chofer", data);
        return response.data;
    } catch (error) {
        console.error("Error createDriver:", error);
        throw error;
    }
}


export const updateDriver = async (data: UpdateDriver, id: string) => {
    try {
        const response = await api.put(`/company/chofer/${id}`, data)
        return response.data
    } catch (error) {
        console.error("Error updateDriver:", error)
        throw error
    }
}


export const deleteDriver = async (id: string) => {
    try {
        const response = await api.delete(`/company/chofer/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleteDriver:", error);
        throw error;
    }

}