import { api } from "@/services/axiosInstance";


export const DocumentVehicleService = async (formData: FormData) => {
    try {
        const response = await api.post("/register-driver/upload/document/vehicle", formData, { headers: { "Content-Type": "multipart/form-data" } }


        );
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message || "Error en la API");
    }
};
