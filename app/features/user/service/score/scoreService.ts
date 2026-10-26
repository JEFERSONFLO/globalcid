import { api } from "@/services/axiosInstance";
import { handleApiError } from "@/utils/error";
import { ScoreSummary } from "../../score/types";

export const getScoreSummary = async (): Promise<ScoreSummary> => {
  try {
    const response = await api.get<ScoreSummary>("/score/me");
    return response.data;
  } catch (error: unknown) {
    handleApiError(error);
  }
};
