import { useState } from "react";
import { createReservation } from "../services/reservation.service";
import { SeatSubmit } from "../types/model/SeatSubmit.model";

export function useReservation() {
    const [loading, setLoading] = useState(false);
    const [reservation, setReservation] = useState<any>();
    const [errorMessage, setErrorMessage] = useState("");

    const reservationCreate = async (data: SeatSubmit) => {
        try {
            setLoading(true);
            const response = await createReservation(data);
            setReservation(response);
            setErrorMessage("");
            return response; // ⬅️ devolvemos la reserva si va bien
        } catch (error: any) {
            // capturamos mensaje de la API
            const apiMessage = error?.response?.data?.message || "Error creando la reservación";
            setErrorMessage(apiMessage);
            throw new Error(apiMessage);
        } finally {
            setLoading(false);
        }
    };

    return { reservation, loading, errorMessage, reservationCreate };
}
