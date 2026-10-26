// services/axiosInstance.ts
import { API } from "@/constants/api/api";
import { getToken } from "@/services/asyncStorageService";
import axios from "axios";

export const api = axios.create({
  baseURL: API ?? "",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (!config.headers.Authorization) {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});
