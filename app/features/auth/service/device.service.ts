import { api } from "@/services/axiosInstance";

export interface DeviceInfo {
    deviceBrand: string;
    deviceModel: string;
    deviceOs: string;
    browserName: string;
    browserVersion: string;
}

export const getDeviceInfo = async (data: DeviceInfo): Promise<any> => {
    try {
        const response = await api.post(
            "/devices/Session/Info/device",
            data
        );
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;

        throw new Error(apiError?.message || "Error desconocido");
    }
};
