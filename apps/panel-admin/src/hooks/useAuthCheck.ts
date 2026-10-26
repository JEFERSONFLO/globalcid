// src/hooks/useAuthCheck.ts
import { useQuery } from "@tanstack/react-query";
import { checkSession } from "../services/session.service";
import { getSessionState } from "../features/auth/session/session.contract";
import { privateSessionQueryKeys } from "../services/queryClient";

export function useAuthCheck() {
    const query = useQuery({
        queryKey: privateSessionQueryKeys.authSession,
        queryFn: checkSession,
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 5 * 60 * 1000,
    });



    const state = query.isSuccess
        ? getSessionState({ data: query.data })
        : query.isError
            ? getSessionState({ error: query.error })
            : undefined;

    return {
        user: state?.status === "authenticated" ? { authenticated: true } : null,
        loading: query.isPending,
        error: query.error,
        status: state?.status,
        isAuthenticated: state?.status === "authenticated",
        refetch: query.refetch,
    };
}
