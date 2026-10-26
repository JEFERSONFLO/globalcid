// hooks/useReservationBusId.ts
import { HistoryReservationBus, ReservationItem, ReservationStatus } from "@/features/Bus/History/services/history.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PaymentRetry, ReservationBusId, ReservationData } from "../success/service/reservation.service";

export const useHistoryReservationBus = (
    status?: ReservationStatus,
    page: number = 1,
    perPage: number = 20
) => {
    return useQuery<ReservationItem[], Error>({
        queryKey: ['historyReservationBus', status, page],
        queryFn: () => HistoryReservationBus(status, page, perPage),
        staleTime: 1000 * 60 * 2,
    });
};

export const useReservationBusId = (idReservation: string) => {
    return useQuery<ReservationData>({
        queryKey: ["reservationBus", idReservation],
        queryFn: () => ReservationBusId(idReservation),
        enabled: !!idReservation,
    });
};
export const usePaymentRetry = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => PaymentRetry(id),
        onSuccess: (data, id) => {
            console.log("Reservation successful:", data);

            // 🔥 Vuelve a cargar SOLO la reserva de ese id
            queryClient.invalidateQueries({
                queryKey: ["reservationBus", id],
            });

            // 🔥 Y también refresca el historial completo
            queryClient.invalidateQueries({
                queryKey: ["historyReservationBus"],
            });
        },
        onError: (error) => {
            console.error("Reservation failed:", error);
        },
    });
};
