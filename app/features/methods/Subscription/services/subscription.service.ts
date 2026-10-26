import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { CreateSubscription, SubscriptionPlan, SubscriptionResponse } from "../types/types.subscription";

export const createSubscription = async (
    data: CreateSubscription
): Promise<SubscriptionResponse> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        const response = await api.post<SubscriptionResponse>(
            "/Subscriptions/create",
            data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        return response.data;
    } catch (error: any) {
        console.error("Error creando suscripción:", error);
        handleApiError(error);
    }
};



export const findAllSubscription = async (): Promise<SubscriptionPlan[]> => {
    try {
        const response = await api.get<SubscriptionPlan[]>("/Subscriptions/plans");
        return response.data;
    } catch (error: any) {
        console.error("Error obteniendo suscripciones:", error);
        handleApiError(error);
    }
};