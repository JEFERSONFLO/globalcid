import { useCallback, useState } from "react";
import { TripDetailsResponse } from "../interface/TripDetails.interface";
import { TripDeatilsService } from "../service/tripdetails.service";
import { TripDetailsDto } from "../types/TripDetails.dto";

export const useTripDetails = () => {
    const [trip, setTrip] = useState<TripDetailsResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [lastDto, setLastDto] = useState<TripDetailsDto | null>(null);

    const fetchTripDetails = useCallback(async (data: TripDetailsDto) => {
        setLoading(true);
        setError(null);
        try {
            const response = await TripDeatilsService(data);
            setTrip(response);
            setLastDto(data);
            return response;
        } catch (err: any) {
            setError(err.message || "Ocurrió un error inesperado");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const sendTripDetails = async (data: TripDetailsDto) => {
        return fetchTripDetails(data);
    };

    const refreshTrip = async () => {
        return fetchTripDetails(lastDto as TripDetailsDto);
    };

    return {
        trip,
        loading,
        error,
        sendTripDetails,
        refreshTrip,
    };
};
