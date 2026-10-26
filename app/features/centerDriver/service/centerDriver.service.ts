import { getToken } from "@/services/asyncStorageService"
import { api } from "@/services/axiosInstance"
import { ensureTokenExists } from "@/utils/auth"
import { handleApiError } from "@/utils/error"
import { Driver, DriverProfileResponse } from "../interface/profile.interface"

export const centerDriverProfile = async (): Promise<Driver> => {
    try {
        const token = await getToken()
        ensureTokenExists(token)
        const response = await api.get("/driver/profile/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data
    } catch (error: any) {
        console.error("Error fetching driver profile:", error)
        handleApiError(error)
    }
}