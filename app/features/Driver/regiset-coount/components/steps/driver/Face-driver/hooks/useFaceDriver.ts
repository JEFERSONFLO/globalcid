import { useState } from "react";
import { AccountDriver } from "../services/Face.service";

export interface DriverPhotoResponse {
    id: string;
    driverProfileId: string;
    type: string;
    url: string;
    status: string;
    rejectionReason: string | null;
    createdAt: string;
    updatedAt: string;
}

export function useUploadDriverPhoto() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<DriverPhotoResponse | null>(null);

    const uploadPhoto = async (formData: FormData) => {
        setLoading(true);
        setError(null);
        setData(null);
        try {
            const response: DriverPhotoResponse = await AccountDriver(formData);
            setData(response);
            return response;
        } catch (err: any) {
            setError(err.message || "Error al subir la foto");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        uploadPhoto,
        loading,
        error,
        data,
    };
}
