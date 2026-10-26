import { useState } from "react";

import { RegisterRouteDriverAccount, registerRoutesDriver } from "../services/routerDriver.service";

export function useRegisterRoutesDriver() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRegisterRoutes = async (data: RegisterRouteDriverAccount) => {
        setLoading(true);
        setError(null);
        try {
            console.log('datos en hook', data)
            const result = await registerRoutesDriver(data);
            return result;
        } catch (err: any) {
            setError(err?.message || "Error al registrar rutas.");
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        handleRegisterRoutes,
        loading,
        error,
    };
}
