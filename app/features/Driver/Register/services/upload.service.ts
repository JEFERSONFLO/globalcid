import { getToken } from "@/services/asyncStorageService";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import axios from "axios";
import { RNFile } from "../hooks/useUploadPhoto";

export const uploadPhoto = async (files: RNFile[]) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);

        console.log('Archivos a subir:', files);

        const formData = new FormData();
        files.forEach(file => {
            formData.append('urls', file as any); // "as any" para evitar error de tipo
        });

        const upload = await axios.post(
            'http://192.168.144.1:3002/register-driver/addGalleryPhotos',
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        console.log("respuesta de subida de fotos", upload);
        return upload.data;
    } catch (error: any) {
        console.error("Error uploading photo:", error);
        handleApiError(error);
    }
};
