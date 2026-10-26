import { useSocket } from "@/context/WebSocketContext";
import { useEffect, useState } from "react";

export type UserStatusPayload = {
  userId: string;
  status: "online" | "offline";
  timeAt: string;
};

export const useAssignedStatus = (userIdToWatch?: string) => {
  const { socket } = useSocket();
  const [statusData, setStatusData] = useState<UserStatusPayload | null>(null);

  useEffect(() => {
    if (!socket || !userIdToWatch) return;

    // 🔍 Emitimos para obtener el estado inicial
    socket.emit("isUserOnline", { userId: userIdToWatch });

    const handleUserStatus = (data: UserStatusPayload) => {
      console.log("🔔 Escuchado 'userStatus':", data);
      if (data.userId === userIdToWatch) {
        setStatusData(data);
      }
    };

    socket.on("userStatus", handleUserStatus);

    return () => {
      socket.off("userStatus", handleUserStatus);
    };
  }, [socket, userIdToWatch]);

  const isOnline = statusData?.status === "online";
  const lastSeen = !isOnline ? statusData?.timeAt : null;

  return { isOnline, statusData, lastSeen };
};
