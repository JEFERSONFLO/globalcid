// src/hooks/useConnectMercadoPago.ts
import { useMutation } from "@tanstack/react-query";
import { connectToMercadoPagoAccount } from "../service/mercadoPago.service";

export const useConnectMercadoPago = () => {
    return useMutation({
        mutationFn: connectToMercadoPagoAccount,
    });
};
