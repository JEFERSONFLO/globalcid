import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    BillingInfo,
    ElectronicBillingService,
    type BillingInfoResponse,
    type ElectronicBillingData,
} from "../services/ElectronicBilling.service";

export const useElectronicBilling = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: ElectronicBillingData) => ElectronicBillingService(data),
        onError: (error: unknown) => {
            console.log("❌ Error en facturación electrónica:", error);
        },
        onSuccess: (data) => {
            console.log("✅ Configuración guardada correctamente:", data);
            queryClient.invalidateQueries({ queryKey: ["billinginfo"] });
        },
    });
};


export const useBillingInfo = () => {
    return useQuery<BillingInfoResponse>({
        queryKey: ["billinginfo"],
        queryFn: BillingInfo,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
