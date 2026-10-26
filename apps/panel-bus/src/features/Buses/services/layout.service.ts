

import { api } from "../../../services/axiosInstance"
import type { Layout } from "../types/layout.type";


export const LayoutService = async () => {
    try {
        const response = await api.get('/layout')
        return response.data
    } catch (error) {
        console.error("Error fetchSeats:", error);
        throw error;
    }
}

export const LayoutById = async (id: string): Promise<Layout> => {
    try {
        const response = await api.get(`/layout/${id}`)
        return response.data
    } catch (error) {
        console.error("Error fetchSeats:", error);
        throw error;
    }
}