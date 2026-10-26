import { useCallback, useEffect, useRef, useState } from "react";
import { VehicleResponse, VehiclePhotos as fetchVehiclePhotos } from "../service/tripdetails.service";

export function useVehiclePhotos(vehicleId?: string) {
    const [data, setData] = useState<VehicleResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const isMounted = useRef(true);

    const fetchPhotos = useCallback(async (isRefresh = false) => {
        if (!vehicleId) return;
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);

            setError(null);
            const res = await fetchVehiclePhotos({ VehicleId: vehicleId });
            if (isMounted.current) setData(res || []);
        } catch (err: any) {
            if (isMounted.current) setError(err);
        } finally {
            if (isMounted.current) {
                if (isRefresh) setRefreshing(false);
                else setLoading(false);
            }
        }
    }, [vehicleId]);

    const refresh = useCallback(() => fetchPhotos(true), [fetchPhotos]);

    useEffect(() => {
        fetchPhotos();
    }, [fetchPhotos]);

    useEffect(() => {
        return () => {
            isMounted.current = false;
        };
    }, []);

    return { data, loading, error, refresh, refreshing };
}
