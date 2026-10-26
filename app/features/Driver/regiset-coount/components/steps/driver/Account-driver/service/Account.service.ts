import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { getDriverRegistrationError } from "../../../../../utils/driverRegistrationError";

export const AccountDriver = async (formData: FormData) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post(
            "/register-driver-account-guard/create/profile/driver/account",
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
        return response.data;
    } catch (error: unknown) {
        throw getDriverRegistrationError(error, "No se pudo crear el perfil de conductor");
    }
};
export const stepPosition = async (): Promise<StepResponse> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post('/register-driver-account-guard/step/postion')
        return response.data
    } catch (error: unknown) {
        throw getDriverRegistrationError(error, "No se pudo consultar el progreso");
    }
}
export type Step =  | "PROFILE_INITIAL"
| "FACE_VERIFICATION"
| "VEHICLE"
| "SELECT_SEAT_VEHICLE"
| "VEHICLE_DOCUMENTS"
| "VEHICLE_GALLERY"
| "ROUTES_VEHICLE"
| "COMPLETED";
export interface StepResponse {

    step: Step

}
