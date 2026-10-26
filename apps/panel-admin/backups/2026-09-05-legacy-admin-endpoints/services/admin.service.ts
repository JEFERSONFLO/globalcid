import { api } from "../../../../services/axiosInstance";
import type { Admin } from "../types/admin.type";
export const fetchAdmins = async (): Promise<Admin[]> => {
    try {
        const response = await api.get("admin/user/all");
        return response.data;
    } catch (error) {
        console.error("Error fetching all users:", error);
        throw error;
    }
};
