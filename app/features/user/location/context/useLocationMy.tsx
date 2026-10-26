// hooks/useLocationData.ts
import { useEffect, useState } from "react";
import { LocationMy } from "../services/locationService";
import { LocationDto } from "../types/location.type";
import { LocationResponse } from "../types/response.type";

interface UseLocationDataResult {
    data: LocationResponse | null;
    loading: boolean;
    errorMessage: string;
}

export const useLocationData = (dataLocation: LocationDto): UseLocationDataResult => {
    const [data, setData] = useState<LocationResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMessage, setErrorMessage] = useState<string>("");

    useEffect(() => {
        const fetchLocationMy = async () => {
            setLoading(true);
            try {
                console.log('datos que recibe la api de location', dataLocation)
                const response = await LocationMy(dataLocation);
                setData(response);
            } catch (error: any) {
                setErrorMessage(error.message || "Error desconocido");
            } finally {
                setLoading(false);
            }
        };

        fetchLocationMy();
    }, []);

    return { data, loading, errorMessage };
};
