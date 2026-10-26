import { useEffect, useState } from "react";
import { Trips } from "../service/trips";

export function useTrips() {
  const [tripList, setTripList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const data = await Trips(); // Se asume que retorna un array
      setTripList(data);
      setErrorMessage(""); // Limpiar error anterior si todo salió bien
    } catch (error: any) {
      setErrorMessage(error.message || "Error al obtener viajes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  return {
    tripList,
    loading,
    errorMessage,
    refetchTrips: fetchTrips, // ✅ Permite recargar manualmente
  };
}
