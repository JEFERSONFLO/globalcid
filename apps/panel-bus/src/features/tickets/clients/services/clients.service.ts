import { api } from "../../../../services/axiosInstance";
import type { ClientDto, ClientsPageResponse, DaraCardsResponse } from "../interfaces/client.interface";

export const fetchClients = async (page: number, limit: number): Promise<ClientsPageResponse> => {
    try {
        const response = await api.get(`clients/all?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("Error fetchClients:", error);
        throw error;
    }
};


export const createClients = async (data: ClientDto) => {
    try {
          console.log("data de la api", data)
        const response = await api.post("clients/create", data);
        console.log("data de respuesta", response)
        return response.data;
    } catch (error) {
        console.error("Error createClients:", error);
        throw error;
    }
};

export const updateClients = async (id: string) => {
    try {
        const response = await api.put(`/clients/update/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error updateClients:", error);
        throw error;
    }
};

export const deleteClients = async (id: string) => {
    try {
        const response = await api.delete(`/clients/delete/${id}`);
        console.log("data de respuesta", response.data)
        return response.data;
    } catch (error) {
        console.error("Error deleteClients:", error);
        throw error;
    }
};

export const fetchDataCards = async (): Promise<DaraCardsResponse> => {
    try {
        const response = await api.get("clients/data/cards");
        return response.data;
    } catch (error) {
        console.error("Error fetchDataCards:", error);
        throw error;
    }
};
