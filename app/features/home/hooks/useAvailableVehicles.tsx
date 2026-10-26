import { useSocket } from "@/context/WebSocketContext";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type AvailableVehicle = {
  id: string;
  isOnline?: boolean;
  disconnectedAt?: string | null;
  [key: string]: unknown;
};

interface AvailableVehiclesContextType {
  vehicles: AvailableVehicle[];
  refresh: () => void; // ✅ función para recargar manualmente
}

const AvailableVehiclesContext = createContext<AvailableVehiclesContextType>({
  vehicles: [],
  refresh: () => { },
});

interface Props {
  children: ReactNode;
}

export const AvailableVehiclesProvider = ({ children }: Props) => {
  const { socket } = useSocket();
  const [vehicles, setVehicles] = useState<AvailableVehicle[]>([]);

  useEffect(() => {
    if (!socket) return;

    const handleVehicles = (data: AvailableVehicle[]) => {
      setVehicles(data);
    };

    socket.on("vehiclesAvailable", handleVehicles);
    socket.emit("getAvailableVehicles");

    return () => {
      socket.off("vehiclesAvailable", handleVehicles); // Limpieza correcta
    };
  }, [socket]);

  // ✅ función para emitir manualmente la solicitud
  const refresh = useCallback(() => {
    if (socket) {
      socket.emit("getAvailableVehicles");
    }
  }, [socket]);

  return (
    <AvailableVehiclesContext.Provider value={{ vehicles, refresh }}>
      {children}
    </AvailableVehiclesContext.Provider>
  );
};

export const useAvailableVehicles = () => useContext(AvailableVehiclesContext);
