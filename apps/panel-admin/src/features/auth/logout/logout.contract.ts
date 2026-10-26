type HttpError = { response?: { status?: number } };

export type LogoutOutcome = "completed" | "retry";

export function getLogoutOutcome(error?: unknown): LogoutOutcome {
  if (!error) return "completed";
  return (error as HttpError)?.response?.status === 401 ? "completed" : "retry";
}
