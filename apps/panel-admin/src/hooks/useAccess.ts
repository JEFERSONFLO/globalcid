import { useQuery } from "@tanstack/react-query"
import { AccessService } from "../services/access.service";
import type { RolePermissionsResponse } from "../interfaces/access.interface";
import { useAuthCheck } from "./useAuthCheck";
import { shouldLoadAccess } from "../features/auth/session/session.contract";
import { privateSessionQueryKeys } from "../services/queryClient";

export const useAccess = () => {
    const { status } = useAuthCheck();
    return useQuery<RolePermissionsResponse>({
        queryKey: privateSessionQueryKeys.access,
        queryFn: AccessService,
        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        enabled: status ? shouldLoadAccess(status) : false,
    });
}
