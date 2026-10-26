import { useSocket } from "@/context/WebSocketContext";
import { useEffect } from "react";

export interface updateSeatInterface {
    succes: boolean
}
export const useUpdateSeat = (onNewUpdateSeat: (succes: updateSeatInterface) => void) => {
    const { socket } = useSocket();

    useEffect(() => {
        if (!socket) return;

        const handleUpdateSeat = (data: updateSeatInterface) => {
            onNewUpdateSeat(data);
        };

        socket.on("seatUpdated", handleUpdateSeat);

        return () => {
            socket.off("seatUpdated", handleUpdateSeat);
        };
    }, [socket, onNewUpdateSeat]);
};
