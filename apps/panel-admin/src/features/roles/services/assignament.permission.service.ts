import { api } from "../../../services/axiosInstance"
import type { AssignmentPermissionsDTO } from "../interface/assignament.permission.interface"



export const AssignmentPermissions = async (data: AssignmentPermissionsDTO) => {
    try {
        const response = await api.post("/access/admin/role/assign-permission", data)
        return response.data
    } catch (error) {
        console.error("error al asignar los pemrisos al rol", error)
        throw error
    }

}


export const RemovePermissions = async (data: AssignmentPermissionsDTO) => {
    try {
        const response = await api.delete("/access/admin/role/remove-permission", { data })
        return response.data
    } catch (error) {
        console.error("error al asignar los pemrisos al rol", error)
        throw error
    }

}