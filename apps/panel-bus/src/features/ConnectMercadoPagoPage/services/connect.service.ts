/* /CompanyBusMercadoPago/connect */

import { api } from "../../../services/axiosInstance";


export const ConnectMercadoPago = async (): Promise<ConnectMercadoPagoResponse> => {
    try {
        const response = await api.get("CompanyBusMercadoPago/connect");
        //console.log(" respuesta de las notificaciones", response.data)
        return response.data;
    } catch (error) {
        console.error("Error ConnectMercadoPago:", error);
        throw error;
    }
}

export interface ConnectMercadoPagoResponse {
    url: string
}




export const ConnectMercadoPagoValid = async (): Promise<ConnectMercadoPagoValidResponse> => {
    try {
        const response = await api.get("Subjecttocompany/connect/valid");
        //console.log(" respuesta de las notificaciones", response.data)
        return response.data;
    } catch (error) {
       // console.error("Error ConnectMercadoPagoValid:", error);
        throw error;
    }
}



export interface ConnectMercadoPagoValidResponse {
    isValid: boolean
}
