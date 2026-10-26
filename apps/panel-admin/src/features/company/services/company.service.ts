import { api } from "../../../services/axiosInstance";
import { handleApiError } from "../../../utils/error";

export const fetchCompany = async (): Promise<CompanyResponse> => {
    try {
        const response = await api.get("admin/user/company/me");
        return response.data;
    } catch (error) {
        console.error("Error fetching company:", error);
        handleApiError(error);
    }
};


export const updateCompany = async (data: CompanyUpdate) => {

    try {
        console.log(" datos enviados a actualizar la company", data)
        const response = await api.patch("admin/user/update/company", data);
        return response.data;
    } catch (error) {
        console.error("Error fetching updateCompany:", error);
        handleApiError(error);
    }


}
export interface CompanyResponse {
    id: number;
    name: string;
    legalName: string;
    ruc: string;
    email: string;
    phone: string;
    address: string;
    website: string;
    logoUrl: string;
    supportEmail: string;
    supportPhone: string;
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    privacyPolicyUrl: string;
    termsUrl: string;
}


export type CompanyUpdate = Omit<
    CompanyResponse,
    "id" | "logoUrl"
>;
export const updateAvatar = async (data: FormData) => {
    try {
        const response = await api.patch(`admin/user/update/company/avatar`, data, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        console.log("respuesta de los datos", response.data)
        return response.data;
    } catch (error) {
        console.error("Error fetching users:", error);
        throw error;
    }
};

