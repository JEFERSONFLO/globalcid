import { useCallback, useState } from "react";
import { LocationMy } from "../services/location.my.service";
import { MyLocation } from "../types/mylocation";


export function useLocationMy() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [result, setResult] = useState<any>(null);

    const sendLocation = useCallback(async (locationData: MyLocation) => {
        try {
            setLoading(true);
            setError(null);
            const response = await LocationMy(locationData);
            setResult(response);

            return response;
        } catch (err: any) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        sendLocation,
        loading,
        error,
        result,
    };
}
