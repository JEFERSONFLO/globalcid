import { api } from "../../../../services/axiosInstance";
import { handleApiError } from "../../../../utils/error";
import type { Driver } from "../types/driver.type";
import {
    buildDriverDetailPath,
    buildDriverListQuery,
    type DriverListFilters,
    type DriverListResponse,
} from "../contracts/driver-list.contract";
import type {
    ValidDriver,
    ValidDriverGeneral,
} from "../types/valid.driver.type";

export const fetchDriver = async (
    filters: DriverListFilters,
): Promise<DriverListResponse> => {
    try {
        const response = await api.get<DriverListResponse>("driver/admin/all", {
            params: buildDriverListQuery(filters),
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching all users:", error);
        handleApiError(error);
    }
};

export const fetchDriverById = async (id: string): Promise<Driver> => {
    try {
        const response = await api.get<Driver>(buildDriverDetailPath(id));
        return response.data;
    } catch (error) {
        console.error("Error fetching by Id users:", error);
        handleApiError(error);
    }
};

export const validPhoto = async (data: ValidDriver): Promise<any> => {
    try {
        const response = await api.post("driver-valid/Vehicle/Photo", data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const validDocument = async (data: ValidDriver): Promise<any> => {
    try {
        const response = await api.post("driver-valid/Document", data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const validFace = async (data: ValidDriver): Promise<any> => {
    try {
        const response = await api.post("driver-valid/face", data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const validGeneral = async (data: ValidDriverGeneral) => {
    try {
        const response = await api.post("driver-valid/general", data);
        console.log('respuesta de validaciones general', response.data)
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};
