export type AuthSessionStatus =
  | "authenticated"
  | "unauthenticated"
  | "unavailable";

export interface AuthSessionState {
  status: AuthSessionStatus;
}

type HttpError = { response?: { status?: number } };

export function getSessionState(input: {
  data?: { ok?: boolean };
  error?: unknown;
}): AuthSessionState {
  if (input.data?.ok === true) return { status: "authenticated" };
  if (input.data?.ok === false) return { status: "unauthenticated" };
  const status = (input.error as HttpError | undefined)?.response?.status;
  if (status === 401) return { status: "unauthenticated" };
  return { status: "unavailable" };
}

export const shouldLoadAccess = (status: AuthSessionStatus) =>
  status === "authenticated";

export type PermissionAccessState =
  | "loading"
  | "allowed"
  | "denied"
  | "unavailable";

export function getPermissionAccessState(
  requiredPermissions: string[] | undefined,
  userPermissions: string[],
  loading: boolean,
  failed: boolean,
): PermissionAccessState {
  if (loading) return "loading";
  if (failed) return "unavailable";
  if (!requiredPermissions?.length) return "allowed";
  return requiredPermissions.some((permission) =>
    userPermissions.includes(permission),
  )
    ? "allowed"
    : "denied";
}
