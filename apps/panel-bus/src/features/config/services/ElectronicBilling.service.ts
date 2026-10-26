import { api } from "../../../services/axiosInstance";

export type Mode = "DEMO" | "PRODUCTION";

export interface ElectronicBillingData {
    provider: string;
    apiUrl: string;
    apiToken: string;
    mode: Mode;
    defaultSerieFactura: string;
    defaultSerieBoleta: string;
}

export const ElectronicBillingService = async (data: ElectronicBillingData) => {
    try {
        const response = await api.post(
            "electronicbilling/company/billing/setup",
            data
        );

        return response.data;
    } catch (error) {
        console.error("❌ Error enviando configuración:", error);
        throw error;
    }
};
export interface BillingInfoResponse {
    configured: boolean,
    provider: string,
    mode: string,
    apiUrl: string,
    defaultSerieFactura: string,
    defaultSerieBoleta: string,
    tokenPreview: string,
    updatedAt: string,
    createdAt: string,
}

export const BillingInfo = async (): Promise<BillingInfoResponse> => {
    try {
        const response = await api.get('electronicbilling/company/billing/info')
        return response.data
    } catch (error) {
        console.log("Error al traer la información.")
        throw error
    }
}