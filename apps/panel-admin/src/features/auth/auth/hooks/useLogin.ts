import { useMutation } from "@tanstack/react-query";
import type { LoginInterface } from "../interfaces/LoginInterface";
import { LoginService } from "../service/auth.service";

export function useLogin() {
    const mutation = useMutation({
        mutationFn: (data: LoginInterface) => LoginService(data),
    });

    return {
        handleLoginAsync: mutation.mutateAsync,
        loading: mutation.isPending,
        data: mutation.data,
        resetLogin: mutation.reset,
    };
}
