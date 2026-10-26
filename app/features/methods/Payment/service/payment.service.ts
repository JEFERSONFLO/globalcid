import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";
import {
  PaymentPreference,
  PaymentPreferenceResponse,
} from "../interfaces/PaymentPreference";

export const paymentPreference = async (
  data: PaymentPreference
): Promise<PaymentPreferenceResponse> => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.post<PaymentPreferenceResponse>(
      "/Payments/create-preference/credits",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error("Error creando preferencia de pago:", error);
    handleApiError(error);
  }
};
