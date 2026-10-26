import { api } from "../../../services/axiosInstance";
export type Provider = "MercadoPago" | "Stripe";
export interface Metadata {
    mode: string;
    currency: string;
}

export interface PaymentGatewayConfigs {
    provider: Provider;
    publicKey: string;
    secretKey: string;
    metadata: Metadata;
}
export const configurePaymentGateway = async (configData: any) => {
    try {
        const response = await api.post("CompanyPaymentGateway", configData);
        return response.data;
    } catch (error) {
        console.error("Error postcreatePakage:", error);
        throw error;
    }
};

export interface PaymentGatewayResponse {
    id: string;
    companyId: string;
    provider: Provider;
    publicKey: string;
    secretKey: string;
    metadata: Metadata;
    createdAt: string;
    updatedAt: string;
}
export const getPaymentGateway = async (provider?: Provider): Promise<PaymentGatewayResponse> => {
    try {
        const response = await api.get("CompanyPaymentGateway", {
            params: { provider }, // se envía como query ?provider=Stripe
        });
        return response.data;
    } catch (error) {
        console.error("Error getPaymentGateway:", error);
        throw error;
    }
};
