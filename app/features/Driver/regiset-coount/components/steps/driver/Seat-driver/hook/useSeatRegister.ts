import { useMutation } from "@tanstack/react-query";
import { SeatDto, SeatService } from "../services/Seat.service";

export function useSeatRegister() {
  const mutation = useMutation({
    mutationFn: (data: SeatDto) => SeatService(data),
  });

  return {
    registerSeats: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message ?? null,
    data: mutation.data,
  };
}