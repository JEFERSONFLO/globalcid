// src/hooks/useSendReservation.ts
import { useState } from "react";
import { Reservation } from "../types/reservation.type";
import { sendReservationToServer } from "../services/reservation.service";


export const useSendReservation = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<null | string>(null);

    const sendReservation = async (data: Reservation) => {
        setLoading(true);
        setError(null);

        try {
            const response = await sendReservationToServer(data);
            return response;
        } catch (err: any) {
            setError(err.message || "Error al enviar la reserva");
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        sendReservation,
        loading,
        error,
    };
};
