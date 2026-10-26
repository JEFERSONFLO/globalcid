import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { handleApiError } from "@/utils/error";

export const getCreditPackages = async (
  hasOffer?: boolean
) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);

    const response = await api.get("/PaymentsCredits/list/packages", {
      params: hasOffer !== undefined ? { hasOffer } : undefined,
    });

    return response.data;
  } catch (error: any) {
    console.error("Error fetching credit packages:", error);
    handleApiError(error);
  }
};
