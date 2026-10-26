import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PaymentGatewayDto, PaymentGatewayResponse, Typo, UpdatePaymentGatewayDto } from "../interfaces/interfaces";
import { createPaymentGateway, getPaymentGateway, updatePaymentGateway } from "../services/usePaymentGateway.service";


export const usePaymentGateway = (type: Typo) => {
    return useQuery<PaymentGatewayResponse>({
        queryKey: ["paymentsGateway", type],
        queryFn: () => getPaymentGateway(type),
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useCreatePaymentGateway = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: PaymentGatewayDto) => createPaymentGateway(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["paymentsGateway"] });
        },
        onError: (error) => {
            console.error("Error updating company:", error);
        },
    });
};

export const useUpdatePaymentGateway = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdatePaymentGatewayDto) => updatePaymentGateway(data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["paymentsGateway", variables.type],
            });
        },
        onError: (error) => {
            console.error("Error updatePaymentGateway:", error);
        },
    });
};