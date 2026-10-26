import { api } from "../../../services/axiosInstance";
import type { TerminalDTO, TerminalResponse, TerminalStatusFilter, UpdateTerminalDTO } from "../interfaces/Terminal.interface";
import type { UbigeResponse } from "../interfaces/ubigeos.interface";

export const fetchTerminales = async (
  page: number,
  limit: number,
  status?: TerminalStatusFilter,
): Promise<TerminalResponse> => {
  try {
    const response = await api.get(
      `company/terminales?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`,
    );
    return response.data;
  } catch (error) {
    console.error("Error fetchTerminales:", error);
    throw error;
  }
};

export const createTerminal = async (data: TerminalDTO) => {
  try {
    console.log("data recibida ", data);
    const response = await api.post("company/terminales", data);
    console.log("respues de la creacion de terminal", response.data);
    return response.data;
  } catch (error) {
    console.error("Error createTerminal:", error);
    throw error;
  }
};

export const ubigeos = async (): Promise<UbigeResponse> => {
  try {
    const response = await api.get("post/ubigeo");

    return response.data;
  } catch (error) {
    console.error("Error ubigeos:", error);
    throw error;
  }
};

// Actualizar una terminal existente
export const updateTerminal = async (
  id: string,
  data: UpdateTerminalDTO,
) => {
  try {
    const response = await api.put(`company/terminales/${encodeURIComponent(id)}`, data);
    return response.data;
  } catch (error) {
    console.error(`Error updateTerminal [${id}]:`, error);
    throw error;
  }
};

// Eliminar una terminal
export const deleteTerminal = async (id: string) => {
  try {
    const response = await api.delete(`company/terminales/${encodeURIComponent(id)}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleteTerminal [${id}]:`, error);
    throw error;
  }
};

// Activar o desactivar temporalmente. La eliminación lógica utiliza DELETE.
export const changeTerminalStatus = async (id: string, status: 'ACTIVE' | 'INACTIVE') => {
  const response = await api.patch(`company/terminales/${encodeURIComponent(id)}/status`, { status });
  return response.data;
};
