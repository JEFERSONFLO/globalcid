import { api } from "./axiosInstance";

export const checkSession = async () => {
    const response = await api.get<{ ok: boolean }>("auth/check-session");
    return response.data;
};
