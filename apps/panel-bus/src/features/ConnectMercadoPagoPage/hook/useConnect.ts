import { useMutation } from "@tanstack/react-query";
import { ConnectMercadoPago, ConnectMercadoPagoValid } from "../services/connect.service";

export const useConnectMercadoPago = () => {
    return useMutation({
        mutationFn: ConnectMercadoPago,

        onSuccess: (data) => {
            if (data?.url) {
                window.open(data.url, "_blank", "noopener,noreferrer");
            }
        },

        onError: (error) => {
            console.error("Error al conectar con MercadoPago:", error);
        },
    });
};
export const useConnectMercadoPagoValid = () => {
    return useMutation({
        mutationFn: ConnectMercadoPagoValid,

        onSuccess: (data) => {
            // data: { isValid: boolean }
            if (data?.isValid) {
                // Aquí colocas la acción cuando es válido
                console.log("La conexión es válida");
            } else {
                console.log("La conexión NO es válida");
            }
        },

        onError: (error) => {
            console.error("Error al validar conexión con MercadoPago:", error);
        },
    });
};