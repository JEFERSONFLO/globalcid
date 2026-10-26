import { useMutation } from "@tanstack/react-query";
import {
    PaymentPreference,
    PaymentPreferenceResponse,
} from "../interfaces/PaymentPreference";
import { paymentPreference } from "../service/payment.service";

export const usePaymentPreference = () => {
    return useMutation<
        PaymentPreferenceResponse,
        Error,
        PaymentPreference
    >({
        mutationFn: paymentPreference,
    });
};
