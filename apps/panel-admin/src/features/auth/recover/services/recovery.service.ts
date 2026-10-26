import { api } from "../../../../services/axiosInstance";

export function requestRecoveryCode(email: string) {
  return api.post("auth/recover-password", { email });
}

export function validateRecoveryCode(code: string) {
  return api.post("auth/recover-password/validate-code", { code });
}

export function resetRecoveryPassword(code: string, password: string) {
  return api.post("auth/recover-password/reset-password", { code, password });
}
