import { useQuery } from "@tanstack/react-query";
import { MyPayment, type MercadoPagoPaymentDTO } from "../services/payment.service";

export const useMyPayment = () => {
    return useQuery<MercadoPagoPaymentDTO[]>({
        queryKey: ["myPayments"],
        queryFn: MyPayment,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

