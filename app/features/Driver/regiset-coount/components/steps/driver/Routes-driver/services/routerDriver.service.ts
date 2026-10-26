
import { RegisterRouteDriver } from "@/features/Driver/Routes/interfaces/routesDriver.interface";
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { getDriverRegistrationError } from "../../../../../utils/driverRegistrationError";



export const registerRoutesDriver = async (data: RegisterRouteDriver) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/register-driver-account-guard/Routes", data);
        return response.data
    } catch (error: unknown) {
        throw getDriverRegistrationError(error, "No se pudieron registrar las rutas");
    }
};
