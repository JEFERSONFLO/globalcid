import { useState } from "react";
import { AccountDriver } from "../service/Account.service";

interface DriverResponse {
  statusCode: number;
  message: string;
  driverId: string;
}

export function useAccountDriver() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DriverResponse | null>(null);

  const registerDriver = async (formData: FormData) => {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const response: DriverResponse = await AccountDriver(formData);
      setData(response);
      return response;
    } catch (err: any) {
      setError(err.message || "Ocurrió un error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    registerDriver,
    loading,
    error,
    data,
  };
}
