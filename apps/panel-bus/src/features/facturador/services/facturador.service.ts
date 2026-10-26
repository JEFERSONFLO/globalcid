import { api } from "../../../services/axiosInstance";
import type { EmisorResponse } from "../types/emisor.type";
import type {
    DataFacturador,
    ValidationResponse,
} from "../types/facturador.type";
import type { IssueVoucherData, RoleResponse } from "../types/issuVoucher.type";
import type { UpdateDtoEmisor } from "../types/update.type";

export const PostProvisor = async (data: DataFacturador): Promise<any> => {
    try {
        const response = await api.post("provisor", data);
        console.log("respuesta del provisor", response);
        return response.data;
    } catch (error) {
        console.error("Error fetchTerminales:", error);
        throw error;
    }
};

export const ValidationFac = async (): Promise<ValidationResponse> => {
    try {
        const response = await api.get("provisor");
        return response.data;
    } catch (error) {
        console.error("Error Validation:", error);
        throw error;
    }
};

export const Emisor = async (): Promise<EmisorResponse> => {
    try {
        const response = await api.get("provisor/emisor");

        return response.data;
    } catch (error) {
        console.error("Error Validation:", error);
        throw error;
    }
};

export const newKey = async () => {
    try {
        const response = await api.patch("provisor/new/key");
        return response.data;
    } catch (error) {
        console.error("Error Validation:", error);
        throw error;
    }
};

export const UpdateEmisor = async (data: UpdateDtoEmisor) => {
    try {
        const response = await api.put("provisor", data);
        console.log("respuesta de la actualizado", response);
        return response.data;
    } catch (error) {
        console.error("Error fetchTerminales:", error);
        throw error;
    }
};

export const IssueVoucher = async (data: IssueVoucherData): Promise<RoleResponse> => {
    try {
        const response = await api.post("provisor/issue-voucher", data);
        console.log("respuesta de la actualizado", response);
        return response.data;
    } catch (error) {
        console.error("Error fetchTerminales:", error);
        throw error;
    }
};
