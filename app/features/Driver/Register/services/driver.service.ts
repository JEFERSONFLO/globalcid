import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { FormDataAPi } from "../types/data";
export const registerDriver = async (data: FormDataAPi) => {
    try {
        const token = await getToken()
        ensureTokenExists(token)
        const register = await api.post('/register-driver', data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
        console.log("✅ Registrado de manera existosa:", register);
        return register.data;
    } catch (error: any) {
        console.error("❌ Error en Registro:", error);
        handleApiError(error);
    }
}