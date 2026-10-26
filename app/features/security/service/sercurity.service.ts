import { ResetPassword } from "@/features/auth/types/recoverPassword";
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
export type ChangePasswordDto = {
    currentPassword: string;
};
export const ChangePassword = async (data: ChangePasswordDto) => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.patch(
            "/recover-password/change-password",
            data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return response.data;
    } catch (error: any) {
        handleApiError(error);
    }
};

export const resetPassword = async (data: ResetPassword) => {
    try {
        const response = await api.post("/recover-password/reset-password", data);
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message);
    }
};


export interface LoginLog {
    id: string;
    login_time: string;
    ip_address: string;
    user_agent: string;
    device_brand: string;
    device_model: string;
    device_os: string;
}
export interface SessionHistory {
    id: string;
    created_at: string;
    is_active: boolean;
    loginLog: LoginLog;
}
export const getSessionHistory = async (): Promise<SessionHistory[]> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get("/devices/Session/history",
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        return response.data;
    } catch (error: any) {
        const apiError = error.response?.data;
        throw new Error(apiError?.message);
    }
};
