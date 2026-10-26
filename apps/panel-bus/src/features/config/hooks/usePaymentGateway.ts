import { useMutation, useQuery } from "@tanstack/react-query";
import { configurePaymentGateway, getPaymentGateway, type PaymentGatewayConfigs, type Provider } from "../services/paymentGateway.service";


export const useConfigurePaymentGateway = () => {
    return useMutation({
        mutationFn: (configData: PaymentGatewayConfigs) => configurePaymentGateway(configData),
        onError: (error) => {
            console.error("Error configuring payment gateway:", error);
        },
        onSuccess: (data) => {
            console.log("Payment gateway configured successfully:", data);
        }
    });
};

export const useGetPaymentGateway = (provider?: Provider) => {
    return useQuery({
        queryKey: ['paymentGateway', provider],
        queryFn: () => getPaymentGateway(provider),
    });
};