import { api } from "@/services/axiosInstance";
import { RegisterDto } from "../types/register.dto";

export const regiter = async (data: RegisterDto) => {
  try {
    const response = await api.post("/register-driver/create/user", data);
    return response.data;
  } catch (error: any) {
    const apiError = error.response?.data;
    throw new Error(apiError?.message);
  }
};
