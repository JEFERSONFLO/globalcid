import { useQuery } from "@tanstack/react-query"
import type { AccessResponse } from "../interfaces/access.interface"
import { AccessService } from "../services/access.service"

export const useAccess = () => {
    return useQuery<AccessResponse>({
        queryKey: ["access"],
        queryFn: AccessService,
        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    });
}