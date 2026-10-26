import { useState } from "react";
import { DriverLocationData, DriverLocationService } from "../services/Driver.location.service";


export function useLocationDriverValid() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);


    const sendValidLocation = async (data: DriverLocationData) => {
        try {
            setLoading(true);
            setError(null);
            const result = await DriverLocationService(data);
            setData(result);
            return result
        } catch (error: any) {
            setError(error)
            throw error
        } finally {
            setLoading(false)
        }
    }


    return { loading, error, data, sendValidLocation };
}