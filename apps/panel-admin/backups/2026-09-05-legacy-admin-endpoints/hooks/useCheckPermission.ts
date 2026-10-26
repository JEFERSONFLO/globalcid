// src/features/auth/hooks/useCheckPermission.ts
import { useQuery } from '@tanstack/react-query';
import { checkAdminPermission } from '../services/permissions.service';


export const useCheckPermission = (permission: string) => {
    return useQuery({
        queryKey: ['permission', permission],
        queryFn: () => checkAdminPermission(permission),
        enabled: !!permission,
    });
};
