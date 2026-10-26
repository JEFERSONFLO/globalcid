import { api } from "../axiosInstance";

export type SunatSearchUserDto = {
    docIdentidad: string;
    tipoDoc: "6" | "1";
};

export type SunatSearchUserResponse = {
    success: boolean;
    data: SunatUserData;
};
export type SunatUserData = {
    status: string;
    source: string;
    exists: boolean;
    data: SunatData;
};
export type SunatData = {
    tipoDoc: string;
    docIdentidad: string;

    razon_social?: string;
    estado?: string;
    condicion?: string;
    departamento?: string;
    provincia?: string;
    distrito?: string;
    nombre?: string;
    nombres?: string;
    apellidos?: string;
    direccion?: string;
    ubigeo?: string;
};
export const SunatSearchUserService = async (
    data: SunatSearchUserDto,
): Promise<SunatSearchUserResponse> => {
    try {
        const response = await api.post("sunat/search/client", data);
        return response.data;
    } catch (error) {
        console.error("Error de user:", error);
        throw error;
    }
};
