import { useQuery } from "@tanstack/react-query";

import type { ReservationStatus } from "../types/reservation.type";
import { fetchReservation } from "../services/Reservation.service";

export const useFetchReservation = (status: ReservationStatus) => {
    return useQuery({
        queryKey: ["reservations", status],
        queryFn: () => fetchReservation(status),
        enabled: !!status,
        staleTime: 1000 * 60 * 5,
    });
};
