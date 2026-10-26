import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { VehicleDto } from "../types/Vehicle.Dto";
import { getDriverRegistrationError } from "../../../../../utils/driverRegistrationError";
export const AccountDriver = async (vehicle: VehicleDto) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post(
            "/register-driver-account-guard/create/vehicle",
            vehicle
        );

        return response.data;
    } catch (error: unknown) {
        throw getDriverRegistrationError(error, "No se pudo registrar el vehículo");
    }
};
