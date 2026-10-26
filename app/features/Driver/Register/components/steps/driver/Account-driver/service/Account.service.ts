import { api } from "@/services/axiosInstance";

export const AccountDriver = async (formData: FormData) => {
    try {
        const response = await api.post("/register-driver/create/profile/driver", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message || "Error en la API");
    }
};
