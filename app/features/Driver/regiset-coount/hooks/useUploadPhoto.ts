import { useState } from "react";
import { uploadPhoto } from "../services/upload.service";

// Tipo compatible con FormData en React Native
export type RNFile = {
    uri: string;
    type: string;
    name: string;
};

type UseUploadPhotoReturn = {
    upload: (files: RNFile[]) => Promise<any>;
    loading: boolean;
    error: string | null;
    data: any;
};

export const useUploadPhoto = (): UseUploadPhotoReturn => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const upload = async (files: RNFile[]) => {
        setLoading(true);
        setError(null);
        setData(null);
        try {
            const result = await uploadPhoto(files);
            setData(result);
            return result;
        } catch (err: any) {
            setError(err?.message || "Error al subir la foto");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { upload, loading, error, data };
};
