// GLOBALCID_BUSES_FIX_V10
import { useQuery } from "@tanstack/react-query";
import { BusesService } from "../service/Buses.service";
import type { BusesData, BusesResponse } from "../types/Bus.type";

export const useBuses = (data: BusesData, enabled = true) => {
  return useQuery<BusesResponse[], Error>({
    // La consulta depende también del tipo de viaje y de vehículo.
    queryKey: [
      "buses",
      data.id,
      data.date,
      data.idRoute,
      data.travelType,
      data.vehicleTypeCompany,
    ],
    queryFn: () => BusesService(data),
    enabled: enabled && !!data.id && !!data.date && !!data.idRoute && !!data.travelType && !!data.vehicleTypeCompany,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false, // Evita disparar repetidamente un endpoint que devuelve 500.
  });
};
