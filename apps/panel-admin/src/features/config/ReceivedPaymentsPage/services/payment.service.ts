import { api } from "../../../../services/axiosInstance";

export interface MercadoPagoPaymentDTO {
    id: number;
    status: string;
    status_detail: string;
    date_approved: string;
    transaction_amount: number;
    transaction_amount_refunded: number;
    net_received_amount: number;
    description: string;
    external_reference: string;
    payment_method_id: string;
    installments: number;
    payer_id: string;
    payer_email: string;
    payer_name?: string;
    fee_amount?: number;
    currency_id: string;
}

export const MyPayment = async (): Promise<MercadoPagoPaymentDTO[]> => {
    try {
        const response = await api.get(`/Metricas/admin/pagos`);
        return response.data;
    } catch (error) {
        console.error("Error MyPayment:", error);
        throw error;
    }
};