import { useQuery } from "@tanstack/react-query";
import { api } from "../../../../services/axiosInstance";
import { fetchCajaRoutes } from "../services/caja-routes";

export function useCajaRoutes() {
  return useQuery({
    queryKey: ["caja", "company-routes"],
    queryFn: () => fetchCajaRoutes(api),
    // No reutilizar el catálogo global ni conservar rutas al salir de caja.
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  });
}
