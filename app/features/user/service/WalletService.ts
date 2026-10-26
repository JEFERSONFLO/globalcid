import { api } from "@/services/axiosInstance";
import { WalletSummary } from "../wallet/types";

export const getWalletSummary = async (): Promise<WalletSummary> => {
  try {
    const response = await api.get<WalletSummary>("/credits/me");
    return response.data;
  } catch (error: any) {
    const apiError = error.response?.data;
    throw new Error(apiError?.message || "Error desconocido");
  }
};
