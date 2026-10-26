/* // hooks/useReservationPending.ts
import { useSocket } from "@/context/WebSocketContext";
import { useEffect } from "react";
import { TripRequestInterface } from "../interfaces/TripsRequest.interface";

export const useReservationPending = (
  onNewReservation: (reservation: TripRequestInterface) => void
) => {
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleReservationPending = (data: TripRequestInterface) => {
      console.log("📩 Nueva reserva recibida:", data);
      onNewReservation(data);
    };

    // 👂 Suscribirse
    socket.on("reservationPending", handleReservationPending);

    // 🧹 Limpiar al desmontar
    return () => {
      socket.off("reservationPending", handleReservationPending);
    };
  }, [socket, onNewReservation]);
};



 */

import { useCallback, useEffect, useState } from "react";

import { TripRequestInterface } from "../interfaces/TripsRequest.interface";
import { ReservationPending } from "../services/reservation.service";

export const useReservationPending = () => {
  const [data, setData] = useState<TripRequestInterface[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ReservationPending();
      setData(result ?? []);
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchReservations();
  }, [fetchReservations]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  return { data, loading, error, refresh };
};
