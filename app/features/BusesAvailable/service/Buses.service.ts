// GLOBALCID_BUSES_FIX_V10
import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import axios from "axios";
import type { BusesData, BusesResponse } from "../types/Bus.type";

export const BusesService = async (data: BusesData): Promise<BusesResponse[]> => {
  const { id, date, idRoute, travelType, vehicleTypeCompany } = data;
  if (!id || !date || !idRoute || !travelType || !vehicleTypeCompany) {
    throw new Error("Faltan datos para consultar buses. Vuelve a elegir empresa, fecha y vehículo.");
  }

  const token = await getToken();
  ensureTokenExists(token);

  // Nunca insertar undefined en los segmentos de la URL.
  const endpoint = [
    "CompanyTenant",
    "buses",
    id,
    date,
    idRoute,
    travelType,
    vehicleTypeCompany,
  ].map(encodeURIComponent).join("/");

  try {
    const response = await api.get<BusesResponse[]>(`/${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!Array.isArray(response.data)) {
      throw new Error("El servidor respondió con un formato inesperado para los buses.");
    }
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      // Diagnóstico solo para desarrollo: sin Authorization ni token.
      if (__DEV__) {
        const detail = error.response?.data?.message;
        console.info("[GLOBALCID buses] Fallo de consulta", {
          status: status ?? "sin respuesta HTTP",
          request: { id, date, idRoute, travelType, vehicleTypeCompany },
          message: typeof detail === "string" ? detail : undefined,
        });
      }
      if (status === 401 || status === 403) {
        throw new Error("Tu sesión no tiene autorización para consultar estos buses.");
      }
      if (status === 404) {
        throw new Error("El servidor no reconoce la búsqueda de buses (HTTP 404).");
      }
      if (status === 500) {
        throw new Error("El servidor tuvo un problema al consultar los buses (HTTP 500). Inténtalo nuevamente.");
      }
      if (!error.response) {
        throw new Error("No se pudo conectar al servidor. Revisa tu conexión.");
      }
      throw new Error(`No se pudieron consultar los buses (HTTP ${status ?? "desconocido"}).`);
    }
    throw error;
  }
};
