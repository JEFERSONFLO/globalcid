import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
    CreateSubscriptionResponse,
    Plan,
    SubscriptionPayment,
} from "../interfaces/pricing.interface";
import {
    createPlanesCompanies,
    createSubscription,
    deletePlanesCompanie,
    fetchPlans,
    updateBusPlanesCompanie,
    type DataPlanDTO,
} from "../services/Pricing.service";

export const usePricing = () => {
    return useQuery<Plan[]>({
        queryKey: ["busPlan"],
        queryFn: fetchPlans,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useSubscription = (setSnackbar?: any) => {
    return useMutation({
        mutationFn: (data: SubscriptionPayment) => createSubscription(data),
        onSuccess: (response: CreateSubscriptionResponse) => {
            if (response?.init_point) {
                window.open(response.init_point, "_blank");
                return;
            }

            if (response?.message) {
                setSnackbar({
                    open: true,
                    severity: "info",
                    message: response.message,
                });
            }
        },
    });
};


export const useCreatePlanDto = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: DataPlanDTO) => createPlanesCompanies(data),
        onSuccess: () => {
            // 🔥 Esto refresca automáticamente los planes
            queryClient.invalidateQueries({ queryKey: ["busPlan"] });
        },
    });
};

export const useDeletePlan = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deletePlanesCompanie,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["busPlan"] });
        },
    });
};
export const useUpdatePlanCompaies = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: DataPlanDTO }) =>
            updateBusPlanesCompanie(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["busPlan"] });
        },
    });
};
