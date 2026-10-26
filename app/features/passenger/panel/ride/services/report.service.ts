import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export type ReportDto = {
    id: string;
    message: string;
};

export const Reportcreate = async (data: ReportDto) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/reservations/report", data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error en enviar Reporte al servidor.");
        handleApiError(error);
    }
};

export const NoticeDriver = async (id: string) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        console.log("id de la ruta", id)

        const response = await api.post(
            `/reservations/notice/driver/point/${id}`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error al enviar la notificación al servidor:", error);
        handleApiError(error);
    }
};
