import { useState } from "react";
import { PhotoService } from "../services/Photos.service";

export function usePhotosVehicle() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerPhotoVehicle = async (formData: FormData) => {
    setLoading(true);
    setError(null);
    try {
      await PhotoService(formData);
    } catch (err: any) {
      const message = err.message || "Ocurrió un error";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    registerPhotoVehicle,
    loading,
    error,
  };
}
