import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { getDriverRegistrationError } from "../../../../../utils/driverRegistrationError";


export const DocumentVehicleService = async (formData: FormData) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/register-driver-account-guard/upload/document/vehicle", formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                }
            }


        );
        return response.data;
    } catch (error: unknown) {
        throw getDriverRegistrationError(error, "No se pudo subir el documento");
    }
};
