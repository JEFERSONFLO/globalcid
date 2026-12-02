import { useSocket } from "@/context/WebSocketContext";
import { useEffect, useState } from "react";

type ReservationUpdate = {
  status: string;
  tripId?: string | null;
  reservationId?: string;
};

export const useStatusReservation = (reservationId?: string) => {
  const { socket } = useSocket();
  const [status, setStatus] = useState<string | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);

  useEffect(() => {
    setStatus(null);
    setTripId(null);
    if (!socket || !reservationId) return;

    const handleStatusReservation = (data: ReservationUpdate) => {
      if (data.reservationId !== reservationId) return;
      setStatus(data.status);
      setTripId(data.tripId ?? null);
    };

    socket.on("statusReservation", handleStatusReservation);

    return () => {
      socket.off("statusReservation", handleStatusReservation);
    };
  }, [socket, reservationId]);

  return { status, tripId };
};
