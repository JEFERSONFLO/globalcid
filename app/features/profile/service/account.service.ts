/* /account/delete/me/account */

import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const DeleteAccount = async () => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.post("/account/delete/me/account", {}, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};


export const ValidateDeleteAccount = async (code: string) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.delete(`/account/valid/delete/me/account/${code}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};