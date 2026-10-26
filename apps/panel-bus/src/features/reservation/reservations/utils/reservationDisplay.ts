import type { Reservation } from "../types/reservation.type";

export const getReservationPassengerName = (reservation: Reservation): string => {
    const registered = reservation.passenger
        ? `${reservation.passenger.first_name ?? ""} ${reservation.passenger.last_name ?? ""}`.trim()
        : "";
    const cashierClient = reservation.passengerclient
        ? `${reservation.passengerclient.firstName ?? ""} ${reservation.passengerclient.lastName ?? ""}`.trim()
        : "";
    return registered || cashierClient || "Pasajero no identificado";
};

export const getReservationDocument = (reservation: Reservation): string =>
    reservation.passenger?.dni || reservation.passengerclient?.documentNumber || "N/A";

export const getReservationEmail = (reservation: Reservation): string =>
    reservation.passenger?.account?.email || reservation.passengerclient?.email || "Email no disponible";

export const getReservationUsageLabel = (used: Reservation["used"]): string => {
    switch (used) {
        case "ACTIVE": return "En uso";
        case "COMPLETED": return "Utilizado";
        case "UNUSED": return "No utilizado";
        case "CANCELED": return "Cancelado";
        case "REJECTED": return "Rechazado";
        default: return "Sin información";
    }
};

export const getReservationDurationLabel = (value: string): string => {
    const text = String(value ?? "").trim();
    let minutes: number;
    if (/^\d+$/.test(text)) {
        minutes = Number(text);
    } else if (/^\d+:\d{2}$/.test(text)) {
        const [hours, rest] = text.split(":").map(Number);
        if (rest >= 60) return "Duración no disponible";
        minutes = hours * 60 + rest;
    } else {
        return "Duración no disponible";
    }
    if (!Number.isSafeInteger(minutes)) return "Duración no disponible";
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return `${rest} min`;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
};
