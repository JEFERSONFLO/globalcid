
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
