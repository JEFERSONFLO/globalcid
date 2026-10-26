import { useState } from "react";
import { SeatDto, SeatService } from "../services/Seat.service";

export function useSeatRegister() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  const registerSeats = async (data: SeatDto) => {
    setLoading(true);
    setError(null);
    try {
      const result = await SeatService(data);
      setData(result);
      return result;
    } catch (err: any) {
      setError(err.message || "Error desconocido");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    registerSeats,
    loading,
    error,
    data,
  };
}
