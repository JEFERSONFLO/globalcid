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
type SocketContextType = {
  socket: Socket | null;
  lastReservationStatus?: ReservationStatusPayload;
  lastReservationPending?: TripRequestInterface;
  lastTripUpdate?: CurrentTripInterface;
  lastRunTrip?: any;
  lastCompleted?: any;
  vehicleSeats: Record<string, any[]>;
  requestVehicleSeats: (vehicleId: string) => void;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  vehicleSeats: {},
  requestVehicleSeats: () => {},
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
  const [vehicleSeats, setVehicleSeats] = useState<Record<string, any[]>>({});

  const socketRef = useRef<Socket | null>(null);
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
        },
      );

      socketRef.current = newSocket;
      setSocket(newSocket);
    };

    connectSocket();

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const requestVehicleSeats = (vehicleId: string) => {
    if (!socket) return;
    socket.emit("requestVehicleSeats", { vehicleId });
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        lastReservationStatus,
        lastReservationPending,
        lastTripUpdate,
        lastRunTrip,
        vehicleSeats,
        requestVehicleSeats,
        lastCompleted,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
