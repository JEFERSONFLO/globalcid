// hooks/useHistoryTrips.ts
import { useEffect, useState, useCallback } from "react";
import { TripHistory } from "../interfaces/history.interface";
import { historyServices, StatusTrip } from "../service/History.service";

interface HistoryFilters {
    status?: StatusTrip;
    limit?: number;
    offset?: number;
}

export const useHistoryTrips = (initialFilters: HistoryFilters = {}) => {
    const [trips, setTrips] = useState<TripHistory[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<HistoryFilters>(initialFilters);

    const fetchTrips = useCallback(async (overrideFilters?: HistoryFilters) => {
        try {
            setLoading(true);
            setError(null);
            const appliedFilters = overrideFilters || filters;
            const data: TripHistory[] = await historyServices(appliedFilters);
            setTrips(data || []);
        } catch (err: any) {
            setError(err.message || "Error al cargar el historial de viajes");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchTrips();
    }, [filters, fetchTrips]);

    return { trips, loading, error, refetch: fetchTrips, setFilters };
};
