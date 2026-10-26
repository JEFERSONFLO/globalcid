import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    UpdateMe,
    UserMe,
    type UserResponse,
    type UserUpdate,
} from "../services/user.me.service";

export const useMe = () => {
    return useQuery<UserResponse>({
        queryKey: ["userMe"],
        queryFn: UserMe,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
export const useUpdateMe = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ data }: { data: UserUpdate }) => UpdateMe(data),
        onSuccess: (updateUser: UserResponse) => {
            void updateUser;
            queryClient.invalidateQueries({ queryKey: ["userMe"] });
        },
        onError: (error) => {
            console.error("Error useUpdateMe", error);
        },
    });
};
