import { useQuery } from "@tanstack/react-query";

import type { User } from "../types/uset.type";
import { fetchAllUsers } from "../services/user.all.service";

export const useAllUsers = () => {
    return useQuery<User[]>({
        queryKey: ["users"],
        queryFn: fetchAllUsers,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
