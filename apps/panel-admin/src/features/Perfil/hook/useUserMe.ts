import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UpdateData, UserResponse } from "../interface/perfil.interface";
import { sendEmailReset, updateAvatarUser, useMe, userUpdateMe } from "../service/user.me.service";
import { privateSessionQueryKeys } from "../../../services/queryClient";


export const userMe = () => {
    return useQuery<UserResponse>({
        queryKey: privateSessionQueryKeys.profile,
        queryFn: useMe,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    })
}

export const useUpdateUser = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data: UpdateData) => userUpdateMe(data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: privateSessionQueryKeys.profile,
            });
        },
        onError: (error) => {
            console.error("Error updating user:", error);
        },
    });

    return mutation;
};

export const useUpdateAvatarUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (formData: FormData) => updateAvatarUser(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: privateSessionQueryKeys.profile,
            });
        },
        onError: (error) => {
            console.error("Error updating avatar:", error);
        },
    });
};
export const useSendEmailReset = () => {
    return useMutation({
        mutationFn: (email: string) => sendEmailReset(email),
        onError: (error) => {
            console.error("Error sending reset email:", error);
        },
    });
};
