import { useQuery } from "@tanstack/react-query";
import { checkSession } from "../services/session.service";

export function useAuthCheck() {

    const query = useQuery({
        queryKey: ["auth-session"],
        queryFn: checkSession,
        retry: false,
        refetchOnWindowFocus: true,
        staleTime: 0,
        // Una revocacion en otro dispositivo debe reflejarse en esta pestana.
        refetchInterval: 30 * 1000,
    });



    return {
        user: query.data?.ok ? { authenticated: true } : null,
        loading: query.isPending,
        error: query.error,
        isAuthenticated: !!query.data?.ok,
        refetch: query.refetch,
    };
}