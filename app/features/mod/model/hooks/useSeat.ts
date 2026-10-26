// hooks/useSeat.ts
import { useCallback, useEffect, useState } from "react";
import { SeatService } from "../services/seat.service";

type Seat = {
    id: number;
    seatIndex: number;
    position: string;
    isAvailable: boolean;
};

export function useSeat() {
    const [seats, setSeats] = useState<Seat[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<any>(null);

    const fetchSeats = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await SeatService();
            const mapped: Seat[] =
                data?.map((s: any, index: number) => ({
                    id: s.id ?? index + 1,
                    seatIndex: s.seatIndex,
                    position: s.position,
                    isAvailable: s.isAvailable,
                })) ?? [];
            setSeats(mapped);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSeats();
    }, [fetchSeats]);

    return { seats, loading, error, refresh: fetchSeats };
}
