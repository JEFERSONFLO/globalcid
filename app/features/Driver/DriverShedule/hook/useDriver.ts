import { BusesData } from "@/features/BusesAvailable/types/Bus.type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DriverService } from "../service/Driver.service";
import { ConfirmReservationDto, DriverReservation } from "../service/Reservation.service";
import { DriverSeat } from "../service/Seat.service";
import { BusesResponse } from "../types/Driver.type";



export const useDriver = (data: BusesData, enabled = true) => {
    return useQuery<BusesResponse[], Error>({
        queryKey: ["buses", data.id, data.date, data.idRoute],
        queryFn: () => DriverService(data),
        enabled: !!data.id && !!data.date && !!data.idRoute && enabled,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchInterval: false,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};
export const useSeatsDriver = (carId: string) => {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: ["seats", carId],
        queryFn: () => DriverSeat(carId),
        enabled: !!carId,
        staleTime: 1000 * 60 * 5,
        retry: 1,
        refetchInterval: 1000 * 60 * 2,
        refetchIntervalInBackground: true,
    });
};

export const useDriverReservation = () => {
    return useMutation({
        mutationFn: (data: ConfirmReservationDto) => DriverReservation(data),
        onSuccess: (data) => {
            console.log("Reservation successful:", data);
        },
        onError: (error) => {
            console.error("Reservation failed:", error);
        },
    });
};
