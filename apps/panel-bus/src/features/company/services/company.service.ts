import { api } from "../../../services/axiosInstance";

export type Status = "ACTIVE" | "SUSPENDED" | "PENDING"
export type Type = "EMPRESA" | "INDEPENDIENTE"
export interface PublicData {
    logoUrl: string | null;
    website: string | null;
    description: string | null;
    createdAt: string | null;
    updatedAt: string | null;
}

export interface CompanyResponse {
    name: string;
    ruc: string;
    address: string;
    phone: string;
    email: string;
    status: Status;
    createdAt: string;
    updatedAt: string;
    type: Type;
    publicData: PublicData | null;
}

export const fetchCompany = async (): Promise<CompanyResponse> => {
    try {
        const response = await api.get("company/my");
        //console.log('response data del company', response.data)
        return response.data;
    } catch (error) {
        console.error("Error fetchCompany all users:", error);
        throw error;
    }
};


export interface UpdateDto {
    name: string
    ruc: string
    address: string
    phone: string
    email: string
    website: string
    description: string
}

export const updateCompany = async (data: UpdateDto) => {
    try {
        console.log("datos a actualizar", data)
        const response = await api.put("company/my", data);
        console.log('response data del company', response.data)
        return response.data;
    } catch (error) {
        console.error("Error updateCompanu:", error);
        throw error;
    }

}

export const uploadCompanyAvatar = async (file: File) => {
    try {
        const formData = new FormData();
        formData.append("avatar", file);

        const response = await api.patch("/company/avatar", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error uploadCompanyAvatar:", error);
        throw error;
    }
};