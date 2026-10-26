
import { api } from "../../../../services/axiosInstance";
import type { PaymentGatewayDto, PaymentGatewayResponse, Typo, UpdatePaymentGatewayDto } from "../interfaces/interfaces";


export const createPaymentGateway = async (data: PaymentGatewayDto) => {
    try {
        const response = await api.post("admin/user/paymentGateway", data);
        return response.data;
    } catch (error) {
        console.error("Error createPaymentGateway:", error);
        throw error;
    }
};

export const getPaymentGateway = async (type: Typo): Promise<PaymentGatewayResponse> => {
    try {
        const response = await api.get(
            `admin/user/paymentGateway/get?type=${type}`
        );
        return response.data;
    } catch (error) {
        console.error("Error getPaymentGateway:", error);
        throw error;
    }
};

export const updatePaymentGateway = async (data: UpdatePaymentGatewayDto) => {

    try {
        const response = await api.patch(
            `admin/user/paymentGateway`, data
        );
        return response.data;
    } catch (error) {
        console.error("Error updatePaymentGateway:", error);
        throw error;
    }
}