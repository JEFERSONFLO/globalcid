import { useMutation } from "@tanstack/react-query";
import type { AxiosProgressEvent } from "axios";
import { api } from "../../../../services/axiosInstance";

interface UploadApkUpdatePayload {
    formData: FormData;
    onUploadProgress?: (event: AxiosProgressEvent) => void;
}

const uploadApkUpdate = async ({
    formData,
    onUploadProgress,
}: UploadApkUpdatePayload) => {
    const response = await api.post("company/update/app", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress,
    });

    return response.data;
};

export const useUploadApkUpdate = () => {
    return useMutation({
        mutationFn: uploadApkUpdate,
    });
};
