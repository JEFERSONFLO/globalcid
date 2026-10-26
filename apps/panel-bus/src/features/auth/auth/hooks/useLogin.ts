import { useMutation } from "@tanstack/react-query";
import type { LoginInterface } from "../interfaces/LoginInterface";
import { LoginService } from "../service/auth.service";

export function useLogin() {
    const mutation = useMutation({
        mutationFn: (data: LoginInterface) => LoginService(data),
        onSuccess: (response) => {
            if (response?.data?.message === "Admin logged in") {
                window.location.reload();
            }
        },
    });

    return {
        handleLogin: mutation.mutate,
        handleLoginAsync: mutation.mutateAsync,
        loading: mutation.isPending,
        errorMessage: mutation.error?.message ?? "",
        data: mutation.data,
    };
}