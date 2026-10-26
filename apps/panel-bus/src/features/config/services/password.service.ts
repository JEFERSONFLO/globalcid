import { api } from "../../../services/axiosInstance";

export const sendResetPasswordCode = async () => {
    try {
        const response = await api.post("Users/reset/password");
        console.log("Correo de restablecimiento enviado:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error al enviar correo de restablecimiento:", error);
        return null;
    }
};
