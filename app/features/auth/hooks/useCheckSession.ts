/* import { useQuery } from "@tanstack/react-query";
import { checkSession } from "../service/authService";

// Tipos de respuesta del backend
interface CheckSessionResponse {
    valid: boolean;
    message?: string;
    user?: any;
}

export const useCheckSession = () => {
    const {
        data,
        error,
        isLoading,
        refetch,
        isError,
        isFetching,
    } = useQuery<CheckSessionResponse>({
        queryKey: ["checkSessions"],
        queryFn: checkSession,
        retry: false, // evita reintentos automáticos con token inválido
    });

    return {
        sessionValid: data?.valid ?? false,
        message: data?.message,
        user: data?.user,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    };
};
 */