import { API } from "@/constants/api/api";
import { CurrentTripInterface } from "@/features/mod/dashboard/interfaces/currentTrip.interface";
import { TripRequestInterface } from "@/features/mod/dashboard/interfaces/TripsRequest.interface";

import { getToken } from "@/services/asyncStorageService";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";

export interface ReservationStatusPayload {
  reservationId: string;
  status:
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED"
  | "ON_THE_WAY"
  | "TRIP_COMPLETED"
  | string;
  [key: string]: any;
}
export interface ChatMessage {
  from: string; // ID del remitente
  message: string; // contenido del mensaje
  at: string; // fecha/hora en formato ISO
  isRead: boolean; // si el mensaje ha sido leído
  [key: string]: any; // para cualquier campo extra que pueda llegar
}

type SocketContextType = {
  socket: Socket | null;
  chatSocket: Socket | null;
  lastReservationStatus?: ReservationStatusPayload;
  lastReservationPending?: TripRequestInterface;
  lastTripUpdate?: CurrentTripInterface;
  lastRunTrip?: any;
  lastCompleted?: any;
  lastMessage?: ChatMessage | null;
  sendMessage?: (id: string, to: string, message: string) => void;
  vehicleSeats: Record<string, any[]>;
  requestVehicleSeats: (vehicleId: string) => void;
  getUserChats?: (search?: string) => void; // <-- nuevo
  getDriverChats?: (search?: string) => void; // <-- nuevo
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  chatSocket: null,
  vehicleSeats: {},
  requestVehicleSeats: () => { },
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  const [lastReservationStatus, setLastReservationStatus] =
    useState<ReservationStatusPayload>();

  const [lastReservationPending, setLastReservationPending] =
    useState<TripRequestInterface>();

  const [lastTripUpdate, setLastTripUpdate] = useState<CurrentTripInterface>();
  const [lastRunTrip, setLastRunTrip] = useState<any>();
  const [lastCompleted, setLastCompleted] = useState<any>();
  const [lastMessage, setLastMessage] = useState<ChatMessage | null>(null);

  const [vehicleSeats, setVehicleSeats] = useState<Record<string, any[]>>({});

  const socketRef = useRef<Socket | null>(null);
  const getUserChats = (search?: string) => {
    if (!chatSocket) {
      console.warn("Chat socket no está conectado pasajero");
      return;
    }
    const payload = search ? { search } : {};
    console.log("📤 Solicitando chats del usuario:", payload);
    chatSocket.emit("getUserChats", payload);
  };

  useEffect(() => {
    const connectSocket = async () => {
      const token = await getToken();
      if (!token) return;
      const newSocket = io(`${API}`, {
        auth: { token },
        reconnection: true, // habilita reconexión automática
        reconnectionAttempts: 30, // máximo 30 intentos
        reconnectionDelay: 1000, // tiempo inicial entre intentos (ms)
        reconnectionDelayMax: 5000, // tiempo máximo entre intentos (ms)
      });

      newSocket.on("connect", () => {
        console.log(`✅ Conectado: ${newSocket.id}`);
      });

      newSocket.on("disconnect", () => {
        console.log("❌ Desconectado");
      });

      // Estado de reservas
      newSocket.on("statusReservation", (data: ReservationStatusPayload) => {
        console.log("🔄 Estado de reserva recibido (global):", data);
        setLastReservationStatus(data);
      });

      // 👉 Nueva reserva pendiente
      newSocket.on("reservationPending", (data: TripRequestInterface) => {
        console.log("📩 Nueva reserva recibida (global):", data);
        setLastReservationPending(data);
      });

      newSocket.on("tripUpdate", (data: CurrentTripInterface) => {
        console.log("📩 Nueva reserva recibida (global):", data);
        setLastTripUpdate(data);
      });
      newSocket.on("TripStarted", (data: any) => {
        setLastRunTrip(data);
      });
      newSocket.on("TripCompleted", (data: any) => {
        console.log("data de tripcompletadoooo", data);
        setLastCompleted(data);
      });
      newSocket.on(
        "vehicleSeatsUpdate",
        (payload: { vehicleId: string; seats: any[] }) => {
          console.log("🚗 Asientos actualizados:", payload);
          setVehicleSeats((prev) => ({
            ...prev,
            [payload.vehicleId]: payload.seats,
          }));
        }
      );

      socketRef.current = newSocket;
      setSocket(newSocket);
    };

    connectSocket();

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const [chatSocket, setChatSocket] = useState<Socket | null>(null);
  const requestVehicleSeats = (vehicleId: string) => {
    if (!socket) return;
    socket.emit("requestVehicleSeats", { vehicleId });
  };

  useEffect(() => {
    const connectChatSocket = async () => {
      const token = await getToken();
      if (!token) return;
      const newChatSocket = io(`${API}/chat`, {
        auth: { token },
        reconnection: true, // habilita reconexión automática
        reconnectionAttempts: 30, // máximo 30 intentos
        reconnectionDelay: 1000, // tiempo inicial entre intentos (ms)
        reconnectionDelayMax: 5000, // tiempo máximo entre intentos (ms)
      });

      newChatSocket.on("connect", () => {
        console.log(`💬 Conectado al chat: ${newChatSocket.id}`);
        getUserChats();
      });
      newChatSocket.on("userChats", (chats) => {
        console.log("📦 Lista de chats del usuario:", chats);
      });

      newChatSocket.on("receiveMessage", (data: ChatMessage) => {
        console.log("📩 Mensaje recibido:", data);
        setLastMessage(data);
      });

      newChatSocket.on("sendMessage", (data) => {
        console.log("📩 Mensaje recibido:", data);
      });

      setChatSocket(newChatSocket);
    };

    connectChatSocket();

    return () => {
      chatSocket?.disconnect();
    };
  }, []);
  const getDriverChats = (search?: string) => {
    if (!chatSocket) {
      console.warn("Chat socket no está conectado driver");
      return;
    }
    const payload = search ? { search } : {};
    console.log("📤 Solicitando chats del conductor:", payload);
    chatSocket.emit("getDriverChats", payload);
  }
  const sendMessage = (id: string, to: string, message: string) => {
    if (!chatSocket) {
      console.warn("Chat socket no está conectado");
      return;
    }

    const messagePayload = {
      id,
      to,
      message,
    };
    console.log("datos enviados al chat", messagePayload);
    chatSocket.emit("sendMessage", messagePayload);
    console.log("📤 Mensaje enviado:", messagePayload);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        chatSocket,
        lastReservationStatus,
        lastReservationPending,
        lastTripUpdate,
        lastRunTrip,
        lastMessage,
        sendMessage,
        vehicleSeats,
        requestVehicleSeats,
        lastCompleted,
        getUserChats, getDriverChats
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
