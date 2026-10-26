import { api } from "../../../services/axiosInstance";
import type { CajaResponse, CreateCaja, UpdateCaja } from "../interfaces/caja.interface";

export const fetchCaja = async (page: number,
    limit: number): Promise<CajaResponse> => {
    try {
        const response = await api.get(`cash/all?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("Error fetchCaja:", error);
        throw error;
    }
};

export const createCaja = async (data: CreateCaja) => {
    try {
        const response = await api.post("cash/create", data);
        return response.data;
    } catch (error) {
        console.error("Error createCaja:", error);
        throw error;
    }
};
export const updateCaja = async (id: string, data: UpdateCaja) => {
    try {
        const response = await api.put(`cash/update/${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Error updateCaja:", error);
        throw error;
    }
};
export const deleteCaja = async (id: string) => {
    try {
        const response = await api.delete(`cash/delete/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleteCaja:", error);
        throw error;
    }
};
