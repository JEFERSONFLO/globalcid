// src/hooks/useRegisterDriver.ts
import { useState } from "react";
import Toast from "react-native-toast-message";
import { FormDataAPi } from "../types/data";
import { registerDriver } from "../services/driver.service";


export const useRegisterDriver = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRegister = async (formData: FormDataAPi) => {
        setLoading(true);
        setError(null);

        try {
            const data = await registerDriver(formData);

            Toast.show({
                type: "success",
                text1: "Conductor registrado exitosamente",
            });

            return data;
        } catch (err: any) {
            const message =
                err?.response?.data?.message || err.message || "Error desconocido";

            setError(message);

            Toast.show({
                type: "error",
                text1: "Error al registrar conductor",
                text2: message,
                position: "top",
            });

            console.error("❌ Error al registrar conductor:", err);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        handleRegister,
        loading,
        error,
    };
};
