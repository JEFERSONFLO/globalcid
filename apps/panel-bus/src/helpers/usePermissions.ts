import { useAccess } from "../hooks/useAccess"

export const usePermissions = () => {
    const { data } = useAccess()

    const permissions = new Set(
        data?.flatMap(access => access.permissions.map(permission => permission.key)) ?? []
    )

    const hasPermission = (required?: string[]) => {
        if (!required || required.length === 0) return true
        return required.every(p => permissions.has(p))
    }

    return { permissions, hasPermission }
}
