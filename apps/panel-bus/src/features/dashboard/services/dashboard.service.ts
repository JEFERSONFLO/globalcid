/* http://localhost:3002/dashboard/admin/cards/data */

import { api } from "../../../services/axiosInstance";

export const fetchCards = async () => {
    try {
        const response = await api.get("dashboard/admin/cards/data");
        return response.data;
    } catch (error) {
        console.error("Error fetching all users:", error);
        throw error;
    }
};