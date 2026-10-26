// src/services/userService.ts
import { api } from "../../../../services/axiosInstance";
import type { User } from "../types/uset.type";

export const fetchAllUsers = async (): Promise<User[]> => {
    try {
        const response = await api.get("/user/all");
        return response.data; // retornamos solo los datos
    } catch (error) {
        console.error("Error fetching all users:", error);
        throw error;
    }
};

export interface UserId {
    id: string;
}
export const suspendUser = async (data: UserId): Promise<void> => {
    try {
        const response = await api.put(`/useradmin/suspend/${data.id}`);
        return response.data;
    } catch (error) {
        console.error("Error suspending user:", error);
        throw error;
    }
};

export const deleteUser = async (data: UserId): Promise<void> => {
    try {
        const response = await api.delete(`/useradmin/delete/${data.id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting user:", error);
        throw error;
    }
};
