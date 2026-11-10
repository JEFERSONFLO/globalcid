import { useCallback, useEffect, useState } from "react";
import { StarTripInterface } from "../../dashboard/interfaces/StartTrip.interface";
import { TripResponse } from "../interfaces/TripDetails.interface";
import { TripDetailsService } from "../services/TripDetails.service";

export const useTripDetails = (tripId: StarTripInterface) => {
    const [tripData, setTripData] = useState<TripResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Usar el ID estable evita solicitudes repetidas al renderizar la pantalla.
    const stableTripId = tripId.TripId;

    const fetchTripDetails = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await TripDetailsService({ TripId: stableTripId });
            if (data) setTripData(data);
        } catch (err: any) {
            console.error("Error en useTripDetails:", err);
            setError("No se pudieron cargar los detalles del viaje");
        } finally {
            setLoading(false);
        }
    }, [stableTripId]);

    useEffect(() => {
        fetchTripDetails();
    }, [fetchTripDetails]);

    return {
        tripData,
        loading,
        error,
        refresh: fetchTripDetails,
    };
};
