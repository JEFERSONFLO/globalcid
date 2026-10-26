import { api } from "../../../services/axiosInstance";
import type {
    OfferPakageDto,
    Pakagedto,
    PakagesResponse,
    SubscriptionResponse,
    SubsriptionPakage,
} from "../types/pakage.type";

export const postcreatePakage = async (data: Pakagedto) => {
    try {
        const response = await api.post("PaymentsCredits/create/package", data);
        return response.data;
    } catch (error) {
        console.error("Error postcreatePakage:", error);
        throw error;
    }
};

export const postcreateOfferPakage = async (data: OfferPakageDto) => {
    try {
        const response = await api.post(
            "PaymentsCredits/create/package/offer",
            data
        );
        console.log("creado oferta...",response.data)
        return response.data;
    } catch (error) {
        console.error("Error postcreateOfferPakage:", error);
        throw error;
    }
};

export const postcreateSubscriptionPakage = async (data: SubsriptionPakage) => {
    try {
        const response = await api.post("Subscriptions/create/package", data);
        return response.data;
    } catch (error) {
        console.error("Error postcreateSubscriptionPakage: ", error);
        throw error;
    }
};

export const getPakages = async (): Promise<PakagesResponse[]> => {
    try {
        const response = await api.get("PaymentsCredits/list/packages");
        return response.data;
    } catch (error) {
        console.error("Error getPakages: ", error);
        throw error;
    }
};

export const getSubscriptions = async (): Promise<SubscriptionResponse[]> => {
    try {
        const response = await api.get("Subscriptions/plans");
        return response.data;
    } catch (error) {
        console.error("Error getPakages: ", error);
        throw error;
    }
};