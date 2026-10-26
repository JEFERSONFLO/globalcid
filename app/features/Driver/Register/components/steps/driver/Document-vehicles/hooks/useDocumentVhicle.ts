import { useState } from "react";
import { DocumentVehicleService } from "../services/Documents.service";

export function useDocumentVehicle() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const registerDocument = async (formData: FormData) => {
        setLoading(true);
        setError(null);
        try {
            await DocumentVehicleService(formData);
        } catch (err: any) {
            const message = err.message || "Ocurrió un error";
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        registerDocument,
        loading,
        error,
    };
}
