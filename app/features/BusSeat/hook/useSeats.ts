import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BusReservation, ConfirmReservationDto } from "../services/Reservation.service";
import { BusSeat, BusSeatV2 } from "../services/Seat.service";

export const useSeats = (busId: string) => {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: ["seats", busId],
        queryFn: () => BusSeat(busId),
        enabled: !!busId,
        staleTime: 1000 * 60 * 5,
        retry: 1,
        refetchInterval: 1000 * 60 * 2,
        refetchIntervalInBackground: true,
    });
};

export const useSeatsV2 = (busId: string) => {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: ["seats", busId],
        queryFn: () => BusSeatV2(busId),
        enabled: !!busId,
        staleTime: 1000 * 60 * 5,
        retry: 1,
        refetchInterval: 1000 * 60 * 2,
        refetchIntervalInBackground: true,
    });
};




// Función para refresh manual
export const useRefreshSeats = () => {
    const queryClient = useQueryClient();

    return (busId: string) => {
        queryClient.invalidateQueries({ queryKey: ["seats", busId] });
    };
};


export const useBusReservation = () => {
    return useMutation({
        mutationFn: (data: ConfirmReservationDto) => BusReservation(data),
        onSuccess: (data) => {
            console.log("Reservation successful:", data);
        },
        onError: (error) => {
            console.error("Reservation failed:", error);
        },
    });
};
