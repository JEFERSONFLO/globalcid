import { useEffect, useState } from "react";
import { CarAvailable } from "../service/carAvailable";

export function useCarAvailable() {
  const [cars, setCars] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const fetchCars = async (limit?: string | "", offset?: string | "") => {
    setLoading(true);
    try {
      const data = await CarAvailable(limit, offset);
      setCars(data);
      setLoading(false);
    } catch (error: any) {
      setErrorMessage(error.message);
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchCars();
  }, []);
  return {
    cars,
    loading,
    errorMessage,
  };
}
