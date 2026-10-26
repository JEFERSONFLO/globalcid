import { api } from "../../../../services/axiosInstance";
import type { Types } from "../../companyAdd/types/types";

export const listCompanies = async (): Promise<Companie[]> => {
    try {
        const response = await api.get("admin/user/list/company");
        return response.data;
    } catch (error) {
        console.error("Error listCompanies:", error);
        throw error;
    }
};

export const toggleStatus = async (id: string) => {
    try {
        const response = await api.patch(`admin/user/company/${id}/toggle-status`);
        return response.data;
    } catch (error) {
        console.error("Error toggleStatus:", error);
        throw error;
    }
};
export type CompaniesResponse = Companie[];
export type StatusCompany = "ACTIVE" | "SUSPENDED" | "PENDING";
export type Companie = {
    id: string;
    name: string;
    ruc: string;
    Address: string;
    phone: string;
    status: StatusCompany;
    type: Types;
    publicData: PublicData;
};
export type PublicData = {
    id: string;
    logoUrl: string;
    website: string;
    description: string;
};
