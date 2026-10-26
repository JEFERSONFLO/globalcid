import { api } from "../../../../services/axiosInstance";
import type { LoginInterface } from "../interfaces/LoginInterface";
import { buildLoginPayload } from "./auth.contract";

export const LoginService = async (data: LoginInterface) => {
  return api.post("auth/login", buildLoginPayload(data));
};
