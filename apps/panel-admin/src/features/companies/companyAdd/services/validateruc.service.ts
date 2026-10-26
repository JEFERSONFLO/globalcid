import { api } from "../../../../services/axiosInstance";

export interface dtoVlidate {
    ruc: string
}
export const validateRuc = async (ruc: dtoVlidate): Promise<RucResponse> => {
    try {
        console.log('ruc recibico', ruc)
        const response = await api.post("facturacion/validar-ruc", ruc);
        return response.data;
    } catch (error) {
        console.error("Error validateRuc:", error);
        throw error;
    }
};
export interface RucResponse {
    success: boolean;
    data: Data;
}

export interface Data {
    nombre: string;
    tipoDocumento: string;
    numeroDocumento: string;
    estado: string;
    condicion: string;
    direccion: string;
    ubigeo: string;
    viaNombre: string;
    zonaCodigo: string;
    zonaTipo: string;
    numero: string;
    interior: string;
    lote: string;
    dpto: string;
    manzana: string;
    kilometro: string;
    distrito: string;
    provincia: string;
    departamento: string;
}
