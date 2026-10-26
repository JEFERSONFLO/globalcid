import { api } from "@/services/axiosInstance";

export const PhotoService = async (formData: FormData) => {
  try {
    console.log("datos recibidos de la subida de fotos", formData);
    const response = await api.post(
      "/register-driver/addGalleryPhotos",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    console.log("respuesta de la subida de fotos", response);
    return response.data;
  } catch (error: any) {
    const apiError = error.response?.data;
    throw new Error(apiError?.message || "Error en la API");
  }
};
