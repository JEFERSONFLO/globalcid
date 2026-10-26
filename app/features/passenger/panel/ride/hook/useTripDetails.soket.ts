/* statusReservation */

import { useSocket } from "@/context/WebSocketContext";
import { useEffect } from "react";

export interface ReservationStatusPayload {
    passengerId: string;
    status:
    | "PENDING"
    | "ACCEPTED"
    | "REJECTED"
    | "CANCELLED"
    | "ON_THE_WAY"
    | string;
    [key: string]: any;
}

export const useReservationStatus = (
    onStatusUpdate: (data: ReservationStatusPayload) => void
) => {
    const { socket } = useSocket();

    useEffect(() => {
        if (!socket) return;

        const handleReservationStatus = (data: ReservationStatusPayload) => {
            console.log("🔄 Estado de reserva actualizado:", data);
            onStatusUpdate(data);
        };

        // 👂 Suscribirse al evento
        socket.on("statusReservation", handleReservationStatus);

        // 🧹 Limpiar al desmontar
        return () => {
            socket.off("statusReservation", handleReservationStatus);
        };
    }, [socket, onStatusUpdate]);
};
