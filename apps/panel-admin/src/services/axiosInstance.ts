import type { InternalAxiosRequestConfig } from "axios";
import axios from "axios";
import { API } from "../constants/apis/api";
import {
    clearPrivateSessionCache,
    privateSessionQueryKeys,
    queryClient,
} from "./queryClient";
export const api = axios.create({
    baseURL: API ?? "",
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

const invalidatePrivateSession = () => {
    clearPrivateSessionCache(queryClient);
    queryClient.setQueryData(privateSessionQueryKeys.authSession, { ok: false });
};

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const path = String(error?.config?.url ?? "");
        const isAuthContract =
            path.includes("auth/login") ||
            path.includes("auth/check-session") ||
            path.includes("auth/logout");

        if (status === 401 && !isAuthContract) {
            invalidatePrivateSession();
        }
        return Promise.reject(error);
    },
);

// CSRF tokens are derived from the HttpOnly session cookie on the server.
// Never persist them to localStorage or attach them to other API origins.
const csrfPanel = "admin";
const unsafeMethods = new Set(["post", "put", "patch", "delete"]);
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (!unsafeMethods.has(String(config.method ?? "get").toLowerCase())) return config;
  // Login creates the session; fetching a session-bound CSRF token first gives 401.
  const path = String(config.url ?? "").replace(/^\/+/, "").split("?")[0].toLowerCase();
  if (path === "auth/login") return config;
  if (config.headers.has("x-gc-csrf")) return config;

  // A separate axios request prevents recursive interception.
  const { default: axios } = await import("axios");
  try {
    const response = await axios.get<{ token: string }>("security/csrf", {
      baseURL: api.defaults.baseURL,
      withCredentials: true,
      params: { panel: csrfPanel },
    });
    config.headers.set("x-gc-csrf", response.data.token);
    config.headers.set("x-gc-csrf-panel", csrfPanel);
  } catch (error) {
    // A 401 here means the cookie is missing or its session expired.
    // Stop the mutation and return to login instead of sending it without CSRF.
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      invalidatePrivateSession();
    }
    throw error;
  }
  return config;
});
