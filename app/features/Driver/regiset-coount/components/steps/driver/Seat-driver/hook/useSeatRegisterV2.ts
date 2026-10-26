import { useMutation } from "@tanstack/react-query";
import { SeatDtoV2, SeatServiceV2 } from "../services/Seat.v2.service";


export function useSeatRegisterV2() {
    const mutation = useMutation({
        mutationFn: (data: SeatDtoV2) => SeatServiceV2(data),
    });

    return {
        registerSeats: mutation.mutateAsync,
        loading: mutation.isPending,
        error: mutation.error?.message ?? null,
        data: mutation.data,
    };
}