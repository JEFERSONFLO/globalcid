// hooks/useTripUpdate.ts
/* import { useSocket } from "@/context/WebSocketContext";
import { useEffect } from "react";
import { CurrentTripInterface } from "../interfaces/currentTrip.interface";

export const useTripUpdate = (
    onTripUpdate: (trip: CurrentTripInterface) => void
) => {
    const { socket } = useSocket();

    useEffect(() => {
        if (!socket) return;

        const handleTripUpdate = (data: CurrentTripInterface) => {
            console.log("📡 Trip actualizado en tiempo real:", data);
            onTripUpdate(data);
        };

        // 👂 Escuchar evento tripUpdate
        socket.on("tripUpdate", handleTripUpdate);

        // 🧹 Limpiar al desmontar
        return () => {
            socket.off("tripUpdate", handleTripUpdate);
        };
    }, [socket, onTripUpdate]);
};
 */