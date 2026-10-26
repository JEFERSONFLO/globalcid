import { api } from "../../../../services/axiosInstance";
import type {
    AdminUserResponse,
    UpdateUserAdm
} from "../types/admin.type";

export const fetchAdmins = async (
  page: number,
  limit: number,
): Promise<AdminUserResponse> => {
  try {
    const response = await api.get(
      `company/bus/admin/users/all?page=${page}&limit=${limit}`,
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw error;
  }
};

export const disableEnable = async (id: string): Promise<any> => {
  try {
    const response = await api.post(`company/bus/admin/users/disable/enable/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error disable and enable  api:", error);
    throw error;
  }
};

export const updateAdmin = async (id: string, data: UpdateUserAdm) => {
  try {
    const response = await api.put(`company/bus/admin/users/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error  update user:", error);
    throw error;
  }
};
