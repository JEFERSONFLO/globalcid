import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { SeatsDriver, SeatsDriverV2 } from "../services/vehicle.service";
import { SeatResponse, SeatResponseV2 } from "../types/model/Seats.model";

export function useSeatsVehicle(idDriver: string) {
    const [seats, setSeats] = useState<SeatResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");

    const fetchSeats = useCallback(async () => {
        if (!idDriver) return;
        try {
            setLoading(true);
            const response = await SeatsDriver(idDriver);
            console.log("Fetched seats:", response);
            setSeats(response);
        } catch (error: any) {
            console.error("Error fetching seats:", error);
            setErrorMessage(error.message || "Error al obtener datos");
        } finally {
            setLoading(false);
        }
    }, [idDriver]);

    useEffect(() => {
        fetchSeats();
    }, [fetchSeats]);

    return { seats, loading, errorMessage, refetch: fetchSeats };
}

export const useSeatsVehicleV2 = (idDriver: string) => {
    const query = useQuery<SeatResponseV2, Error>({
        queryKey: ["seats-vehicle-v2", idDriver],
        queryFn: () => SeatsDriverV2(idDriver),
        enabled: !!idDriver,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });

    return {
        seats: query.data ?? {
            seats: [],
            svgLayout: { id: "", svgMarkup: "" },
        },
        loading: query.isLoading,
        errorMessage: query.error?.message ?? "",
        refetch: query.refetch,
        isFetching: query.isFetching,
    };
};
