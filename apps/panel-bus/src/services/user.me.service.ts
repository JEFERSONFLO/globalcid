import { api } from "./axiosInstance";

export interface Rol {
  name: string;
}
export interface UserResponse {
  id: string;
  first_name: string;
  last_name: string;
  dni: string;
  address: string;
  email: string;
  phone: string;
  avatar: string;
  role: Rol;
  company: {
    type: "EMPRESA" | "INDEPENDIENTE"
  }
}
export interface UserUpdate {
  first_name: string;
  last_name: string;
  dni: string;
  address: string;
  phone: string;
}
export const UserMe = async (): Promise<UserResponse> => {
  try {
    const response = await api.get("comapny/user/auth/me");
    return response.data;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw error;
  }
};
export const UpdateMe = async (data: UserUpdate) => {
  try {
    const response = await api.patch("comapny/user/auth/me", data);
    return response.data;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw error;
  }
};
