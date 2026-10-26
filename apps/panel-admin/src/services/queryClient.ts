import { QueryClient } from "@tanstack/react-query";
import { getLogoutOutcome } from "../features/auth/logout/logout.contract.ts";

export const queryClient = new QueryClient();

export const privateSessionQueryKeys = {
  access: ["access"] as const,
  authSession: ["auth-session"] as const,
  permission: ["permission"] as const,
  profile: ["user"] as const,
  staffRoles: ["staff-roles"] as const,
  staffSecurity: ["staff-security"] as const,
};

export function clearPrivateSessionCache(client: QueryClient = queryClient) {
  for (const queryKey of Object.values(privateSessionQueryKeys)) {
    client.removeQueries({ queryKey });
  }
}

export function clearPrivateSessionCacheForLogout(
  error?: unknown,
  client: QueryClient = queryClient,
): boolean {
  if (getLogoutOutcome(error) !== "completed") return false;
  clearPrivateSessionCache(client);
  return true;
}
