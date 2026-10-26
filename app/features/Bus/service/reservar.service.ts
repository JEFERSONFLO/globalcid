import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import { CompanyResponse, companyTenantData } from "../types/companyType";




export const companyTenant = async (data: companyTenantData): Promise<CompanyResponse[]> => {
    try {
        const token = await getToken();
        ensureTokenExists(token);
        const response = await api.get(`/CompanyTenant/Tenant/${data.type}/${data.routeId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error: any) {
        console.log(" Error en companyTenant", error);
        handleApiError(error);
    }
};
