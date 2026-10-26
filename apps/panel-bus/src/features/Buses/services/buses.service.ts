/* /Subjecttocompany/list/buses */

import { api } from "../../../services/axiosInstance";
import type { BusResponse } from "../types/Bus.type";
import type {
  AssignServiceData,
  EditBusDto,
  RoutesResponse,
  ServicesData,
  VehicleFormData,
} from "../types/Route.type";

export const FetchBuses = async (
  page: number,
  limit: number,
  routeId?: string
): Promise<BusResponse> => {
  try {
    const response = await api.get(`company/buses?page=${page}&limit=${limit}`, {
      params: routeId ? { routeId } : {},
    });

    return response.data;
  } catch (error) {
    console.error("Error fetchBuses:", error);
    throw error;
  }
};
export const ListRoutes = async (type: string): Promise<RoutesResponse[]> => {
  try {
    const response = await api.get("/app/route/all", { params: { type } });
    return response.data;
  } catch (error) {
    console.error("Error ListRoutes:", error);
    throw error;
  }
};

export const CreateBuses = async (data: VehicleFormData) => {
  try {
    // maxWeight/maxSize son campos antiguos del formulario, no son parte
    // del contrato actual para crear buses sin encomiendas.
    const payload: Partial<VehicleFormData> = { ...data };
    if (!data.allowPackages) {
      delete payload.maxWeight;
      delete payload.maxSize;
    }
    const response = await api.post(`company/buses`, payload);
    console.log("Datos para crear el bus,.::", response.data)
    return response.data;
  } catch (error) {
    console.error("Error CreateBuses:", error);
    throw error;
  }
};

export const UpdateBuss = async (id: string, data: EditBusDto) => {
  try {
    console.log("datos enviaron para actualizar los buses", data);
    const response = await api.put(`company/buses/edit/bus/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error UpdateBuss:", error);
    throw error;
  }
};

export const DeleteBussService = async (serviceId: string, busId: string) => {
  try {
    const response = await api.delete(
      `company/buses/delete/bus/service/${serviceId}/${busId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error DeleteBuss:", error);
    throw error;
  }
};
export const AcctionBus = async (id: string) => {
  try {
    const response = await api.delete(
      `company/buses/delete/bus/${id}`
    );
    return response.data;
  } catch (error) {
    console.error("Error AcctionBus:", error);
    throw error;
  }
};
export const ChangeBusStatus = async (id: string, status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE') => {
  const response = await api.patch(`company/buses/status/${id}`, { status });
  return response.data;
};

export const AssignService = async (data: AssignServiceData) => {
  try {
    const response = await api.post(
      `company/buses/crete/bus/service`,
      data
    );
    return response.data;
  } catch (error) {
    console.error("Error AssignService:", error);
    throw error;
  }
};

export interface ListServiceResponse {
  id: string;
  name: string;
  icon: string;
}
export const ListService = async (): Promise<ListServiceResponse[]> => {
  try {
    const response = await api.get("/Subjecttocompany/list/services");
    return response.data;
  } catch (error) {
    console.error("Error ListService:", error);
    throw error;
  }
};

export const CreateService = async (data: ServicesData) => {
  try {
    const response = await api.post(`/Subjecttocompany/crete/service`, data);
    return response.data;
  } catch (error) {
    console.error("Error AssignService:", error);
    throw error;
  }
};
