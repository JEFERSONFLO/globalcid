import { useQuery } from "@tanstack/react-query"
import { fetchAdmins } from "../services/admin.service"
import type { Admin } from "../types/admin.type"

export const useAdmins = () => {
    return useQuery<Admin[]>({
        queryKey: ["admins"],
        queryFn: fetchAdmins,
        staleTime: 5 * 60 * 1000,
        retry: 2
    })
}
