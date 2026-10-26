import type { Types } from "../../../features/companies/companyAdd/types/types";
import { api } from "../../../services/axiosInstance";
import type {
    CreateSubscriptionResponse,
    Plan,
    SubscriptionPayment,
} from "../interfaces/pricing.interface";
export const fetchPlans = async (): Promise<Plan[]> => {
    try {
        const response = await api.get("BusSubscriptionsPanel/plans/buses/all");
        return response.data;
    } catch (error) {
        console.error("Error fetching fetchPlans:", error);
        throw error;
    }
};

export const createSubscription = async (
    data: SubscriptionPayment
): Promise<CreateSubscriptionResponse> => {
    try {
        const response = await api.post<CreateSubscriptionResponse>(
            "/subscriptions/companies/create/preapproval",
            data
        );
        console.log("respuesta de crear",response.data)
        return response.data;
    } catch (error) {
        console.error("Error al crear la suscripción:", error);
        throw error;
    }
};
export type BillingType = "COMMISSION" | " SUBSCRIPTION"
export interface DataPlanDTO {
    name: string;
    maxVehicles: number;
    unlimitedVehicles: boolean;
    cost: number;
    hasMonthly: boolean;
    description: string;
    hasAnnual: boolean;
    discount: number;
    commissionRate: number;
    type: Types;
    billingType: BillingType

}

export const createPlanesCompanies = async (data: DataPlanDTO) => {
    try {
        const response = await api.post<CreateSubscriptionResponse>(
            "BusSubscriptionsPanel/buspanelplan/create",
            data
        );
        return response.data;
    } catch (error) {
        console.error("Error al crear la suscripción:", error);
        throw error;
    }
};

export const deletePlanesCompanie = async (id: string) => {
    try {
        console.log("id de plan a eliminar", id)
        const response = await api.delete(
            `BusSubscriptionsPanel/buspanelplan/${id}`
        );
        console.log("respuesta de la api", response.data)
        return response.data;
    } catch (error: any) {
        console.error("Error al eliminar o activar el plan:", error);
        throw error?.response?.data ?? error;
    }
};

export const updateBusPlanesCompanie = async (id: string, data: DataPlanDTO) => {
    try {
        const response = await api.patch(
            `BusSubscriptionsPanel/buspanelplan/${id}/update`,
            data
        );
        return response.data;
    } catch (error) {
        console.error("Error al actualizar la suscripción:", error);
        throw error;
    }
}