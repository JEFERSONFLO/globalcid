import { api } from "../../../../services/axiosInstance";
import type { CashiersResponse } from "../interfaces/cashiers.interface";

export const fetchCashiers = async (): Promise<CashiersResponse[]> => {
    try {
        const response = await api.get("assignment-users/assignment-all");
        return response.data;
    } catch (error) {
        console.error("Error fetchCashiers:", error);
        throw error;
    }
};
export const fetchCashiersById = async (
    id: string
): Promise<CashiersResponse> => {
    try {
        const response = await api.get(`assignment-users/assignment-by-id/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetchCashiersById:", error);
        throw error;
    }
};

export const assignedTerminal = async (userId: string, terminalId: string) => {
    try {
        const response = await api.post(
            `assignment-users/assignment-terminal/${userId}/${terminalId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error assignedTerminal:", error);
        throw error;
    }
};
/* /assignment-users/assignment-terminal/asd/sad/asd/update */

export const updateAssignedTerminal = async (
    id: string,
    userId: string,
    terminalId: string
) => {
    try {
        const response = await api.put(
            `assignment-users/assignment-terminal/${id}/${userId}/${terminalId}/update`
        );
        return response.data;
    } catch (error) {
        console.error("Error assignedTerminal:", error);
        throw error;
    }
};

export const assignedCash = async (
    id: string,
    userId: string,
    cashId: string
) => {
    try {
        const response = await api.put(
            `assignment-users/assignment-cash/${id}/${userId}/${cashId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error assignedCash:", error);
        throw error;
    }
};
