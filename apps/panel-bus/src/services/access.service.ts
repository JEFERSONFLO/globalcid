import type { AccessResponse } from "../interfaces/access.interface";
import { api } from "./axiosInstance";



export const AccessService = async (): Promise<AccessResponse> => {
    try {
        const response = await api.get("company/access/my-access/my");
        //console.log("datos de accesos", response.data)
        return response.data;

    } catch (error) {
        console.error("Error de Access:", error);
        throw error;
    }
};
