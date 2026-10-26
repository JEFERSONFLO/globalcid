/* hooks/useStatusReservation.ts */
import { useSocket } from "@/context/WebSocketContext";
import { useEffect, useState } from "react";

export const useStatusReservation = () => {
  const { socket } = useSocket();
  const [status, setStatus] = useState<string | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;

    const handleStatusReservation = (data: {
      status: string;
      passengerId: string;
      tripId: string
    }) => {
      console.log("📢 Estado de tu reservación fue actualizado:", data.status);
      setStatus(data.status,);
      setTripId(data.tripId)
    };

    // escuchar evento
    socket.on("statusReservation", handleStatusReservation);

    // 🧹 Limpiar al desmontar
    return () => {
      socket.off("statusReservation", handleStatusReservation);
    };
  }, [socket]);

  return { status, tripId };
};
