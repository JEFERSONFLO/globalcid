import { api } from "../../../services/axiosInstance";
import type { UpdateData, UserResponse } from "../interface/perfil.interface";

export const url = "/admin/user/me";
export const useMe = async (): Promise<UserResponse> => {
    const response = await api.get<UserResponse>(`${url}`);
    return response.data;
};

export const userUpdateMe = async (data: UpdateData) => {
    try {
        const response = await api.put(`${url}`, data);
        return response.data;
    } catch (error) {
        console.error("Error fetching  users:", error);
        throw error;
    }
};

export const updateAvatarUser = async (data: FormData) => {
    try {
        const response = await api.patch(`${url}/avatar`, data, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        console.log("respuesta de los datos", response.data)
        return response.data;
    } catch (error) {
        console.error("Error fetching  users:", error);
        throw error;
    }
}

export const sendEmailReset = async () => {
    try {
        const response = await api.post(`admin/user/reset/password`);
        return response.data;
    } catch (error) {
        console.error("Error fetching  sendEmailReset:", error);
        throw error;
    }
}
