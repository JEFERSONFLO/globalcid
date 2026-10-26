import { getToken } from "@/services/asyncStorageService";
import { api } from "@/services/axiosInstance";
import { ensureTokenExists } from "@/utils/auth";
import { getDriverRegistrationError } from "../../../../../utils/driverRegistrationError";

export const PhotoService = async (formData: FormData) => {
  try {
    const token = await getToken();
    ensureTokenExists(token);
    console.log("datos recibidos de la subida de fotos", formData);
    const response = await api.post(
      "/register-driver-account-guard/addGalleryPhotos",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",

        }
      }
    );
    console.log("respuesta de la subida de fotos", response);
    return response.data;
  } catch (error: unknown) {
    throw getDriverRegistrationError(error, "No se pudo subir la foto del vehículo");
  }
};
