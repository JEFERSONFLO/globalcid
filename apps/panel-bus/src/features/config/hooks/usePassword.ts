import { useMutation } from "@tanstack/react-query";
import { sendResetPasswordCode } from "../services/password.service";

export const useSendResetPasswordCode = () => {
    return useMutation({
        mutationFn: () => sendResetPasswordCode(),
        onError: (error) => {
            console.error("Error al enviar el código de restablecimiento:", error);
        },
        onSuccess: (data) => {
            console.log("Código de restablecimiento enviado correctamente:", data);
        },
    });
};