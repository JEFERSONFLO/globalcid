import {
    Armchair,
    BusFront,
    Check,
    Clock3,
    Copy,
    CreditCard,
    MapPinned,
    QrCode,
    Route,
    Ticket,
    UserRound,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "../../../../hooks/useTheme";
import { statusMap, type Reservation, type ReservationStatus } from "../types/reservation.type";
import { getReservationPassengerName, getReservationDocument, getReservationEmail, getReservationUsageLabel, getReservationDurationLabel } from "../utils/reservationDisplay";

interface ReservationDetailModalProps {
    open: boolean;
    reservation: Reservation | null;
    onClose: () => void;
    onStatusChange?: (reservationId: string, newStatus: ReservationStatus) => void;
}

export const ReservationDetailModal = ({
    open,
    reservation,
    onClose,
    onStatusChange,
}: ReservationDetailModalProps) => {
    const { mode } = useTheme();
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const isDark = mode === "dark";

    useEffect(() => {
        if (!open) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, onClose]);

    if (!open || !reservation) return null;

    const passengerName = getReservationPassengerName(reservation);

    const getStatusColor = (status: ReservationStatus) => {
        switch (status) {
            case "ACCEPTED":
                return "border-emerald-200 bg-emerald-100 text-emerald-800";
            case "PENDING":
                return "border-amber-200 bg-amber-100 text-amber-800";
            case "REJECTED":
            case "DENIED":
                return "border-red-200 bg-red-100 text-red-800";
            default:
                return isDark
                    ? "border-slate-600 bg-slate-700 text-slate-100"
                    : "border-slate-200 bg-slate-100 text-slate-700";
        }
    };

    const formatDate = (dateString: string) =>
        new Date(dateString).toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });

    const formatTime = (dateString: string) =>
        new Date(dateString).toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
        });

    const calculateTimeRemaining = (departureDate: string) => {
        const diff = new Date(departureDate).getTime() - Date.now();
        if (diff <= 0) return "El viaje ya partió";
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        if (days > 0) return `${days}d ${hours}h restantes`;
        if (hours > 0) return `${hours}h restantes`;
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${minutes}min restantes`;
    };

    const copyToClipboard = (value: string, field: string) => {
        navigator.clipboard.writeText(value);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const handleStatusChange = (newStatus: ReservationStatus) => {
        onStatusChange?.(reservation.id, newStatus);
    };

    const getProgressValue = () => {
        if (reservation.used === "COMPLETED") return 100;
        if (reservation.status === "ACCEPTED") return 66.67;
        return 33.33;
    };

    const panelClass = isDark
        ? "border-slate-700 bg-slate-900 text-slate-100"
        : "border-slate-200 bg-white text-slate-900";
    const secondaryClass = isDark ? "text-slate-400" : "text-slate-500";
    const sectionClass = `rounded-xl border p-5 shadow-sm transition-shadow hover:shadow-md ${panelClass}`;
    const labelClass = `text-sm ${secondaryClass}`;
    const iconClass = "h-5 w-5 shrink-0 text-blue-500";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-0 sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="reservation-detail-title"
                className={`flex h-full w-full max-w-5xl flex-col overflow-hidden shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl ${
                    isDark ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
                }`}
            >
                <header className={`flex shrink-0 items-center justify-between gap-3 border-b px-5 py-4 ${panelClass}`}>
                    <div className="flex min-w-0 items-center gap-3">
                        <Ticket className="h-6 w-6 shrink-0 text-blue-500" aria-hidden="true" />
                        <h2 id="reservation-detail-title" className="truncate text-lg font-bold sm:text-xl">
                            Detalles de la Reservación
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar detalles de la reservación"
                        className={`rounded-lg p-2 transition-colors ${isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"}`}
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className={`border-b px-5 py-6 ${panelClass}`}>
                        <div className="grid gap-6 md:grid-cols-2 md:items-center">
                            <div className="flex min-w-0 items-center gap-4">
                                {reservation.passenger?.avatar ? (
                                    <img
                                        src={reservation.passenger.avatar}
                                        alt={passengerName}
                                        className="h-16 w-16 shrink-0 rounded-full border-[3px] border-blue-500 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-blue-500 bg-blue-100 text-blue-700">
                                        <UserRound className="h-8 w-8" aria-hidden="true" />
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <h3 className="break-words text-lg font-bold">{passengerName}</h3>
                                    <p className={`break-all text-sm ${secondaryClass}`}>
                                        {getReservationEmail(reservation)}
                                    </p>
                                    <p className={`mt-1 flex items-center gap-1 text-sm ${secondaryClass}`}>
                                        <UserRound className="h-4 w-4" aria-hidden="true" />
                                        Documento: {getReservationDocument(reservation)}
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-3 md:ml-auto md:w-full md:max-w-xs">
                                <div className="flex items-center justify-between gap-3">
                                    <span className={labelClass}>Estado:</span>
                                    <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${getStatusColor(reservation.status)}`}>
                                        {statusMap[reservation.status] ?? reservation.status}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                    <span className={labelClass}>Usado:</span>
                                    <span className={`rounded-full border px-3 py-1 text-sm font-medium ${
                                        reservation.used === "COMPLETED"
                                            ? "border-emerald-400 text-emerald-600"
                                            : isDark ? "border-slate-600 text-slate-300" : "border-slate-300 text-slate-600"
                                    }`}>
                                        {getReservationUsageLabel(reservation.used)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {reservation.status === "REJECTED" || reservation.status === "DENIED" ? (
                        <div className={`border-b px-5 py-3 text-sm ${panelClass}`}>
                            Esta reserva fue {reservation.status === "REJECTED" ? "rechazada" : "denegada"}.
                            Esta reserva ya no mantiene asientos ocupados.
                        </div>
                    ) : (
                        <div className={`border-b px-5 py-4 ${panelClass}`}>
                            <div className={`mb-2 flex justify-between gap-2 text-xs ${secondaryClass}`}>
                                <span>Pendiente</span><span>Aceptado</span><span>Utilizado</span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label="Progreso de la reservación"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={getProgressValue()}
                                className={`h-2 overflow-hidden rounded-full ${isDark ? "bg-slate-700" : "bg-slate-200"}`}
                            >
                                <div
                                    className="h-full rounded-full bg-blue-500 transition-all"
                                    style={{ width: `${getProgressValue()}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="grid gap-5 p-5 md:grid-cols-2">
                        <article className={sectionClass}>
                            <h3 className="mb-5 flex items-center gap-2 text-base font-bold">
                                <Ticket className={iconClass} aria-hidden="true" />
                                Información de la Reservación
                            </h3>
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className={labelClass}>ID de Reserva:</span>
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span className="break-all font-mono text-sm font-bold">{reservation.id}</span>
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboard(reservation.id, "id")}
                                            aria-label="Copiar ID de reservación"
                                            title={copiedField === "id" ? "¡Copiado!" : "Copiar ID"}
                                            className={`rounded-md p-1.5 ${isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"}`}
                                        >
                                            {copiedField === "id" ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                                <hr className={isDark ? "border-slate-700" : "border-slate-200"} />
                                <div className="flex items-center justify-between gap-3">
                                    <span className={labelClass}>Asientos Reservados:</span>
                                    <span className="rounded-full bg-blue-600 px-2.5 py-1 text-sm font-semibold text-white">
                                        {reservation.seatsReserved}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                    <span className={labelClass}>Precio Total:</span>
                                    <strong className="text-lg text-blue-500">${reservation.totalPrice}</strong>
                                </div>
                            </div>
                        </article>

                        <article className={sectionClass}>
                            <h3 className="mb-5 flex items-center gap-2 text-base font-bold">
                                <Route className={iconClass} aria-hidden="true" />
                                Información del Viaje
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className={`flex items-center gap-1 ${labelClass}`}><MapPinned className="h-4 w-4" /> Ruta</p>
                                    <p className="font-medium">{reservation.route.name}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className={`flex items-center gap-1 ${labelClass}`}><Clock3 className="h-4 w-4" /> Salida</p>
                                        <p className="font-medium">{reservation.busAvailability.departureTerminal?.name ?? "No especificada"}</p>
                                        <p className={`text-xs ${secondaryClass}`}>
                                            {formatTime(reservation.busAvailability.startDate)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className={`flex items-center gap-1 ${labelClass}`}><Clock3 className="h-4 w-4" /> Llegada</p>
                                        <p className="font-medium">{reservation.busAvailability.arrivalTerminal?.name ?? "No especificada"}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className={`flex items-center gap-1 ${labelClass}`}><CreditCard className="h-4 w-4" /> Fecha y Hora</p>
                                    <p>{formatDate(reservation.busAvailability.startDate)}</p>
                                    <p className="text-xs font-bold text-blue-500">
                                        {calculateTimeRemaining(reservation.busAvailability.startDate)}
                                    </p>
                                </div>
                                <div>
                                    <p className={labelClass}>Duración del Viaje</p>
                                    <p>{getReservationDurationLabel(reservation.busAvailability.durationMinutes)}</p>
                                </div>
                            </div>
                        </article>

                        <article className={sectionClass}>
                            <h3 className="mb-5 flex items-center gap-2 text-base font-bold">
                                <BusFront className={iconClass} aria-hidden="true" />
                                Información del Bus
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className={labelClass}>Vehículo</p>
                                    <p className="font-medium">{reservation.bus.name}</p>
                                    <p className={labelClass}>{reservation.bus.model} • {reservation.bus.plate}</p>
                                </div>
                                <div>
                                    <p className={labelClass}>Capacidad</p>
                                    <p>{reservation.bus.seatsTotal} asientos • {reservation.bus.floors} {reservation.bus.floors === 1 ? "piso" : "pisos"}</p>
                                </div>
                            </div>
                        </article>

                        <article className={sectionClass}>
                            <h3 className="mb-5 flex items-center gap-2 text-base font-bold">
                                <Armchair className={iconClass} aria-hidden="true" />
                                Asientos Reservados
                            </h3>
                            {reservation.reservedSeats.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {reservation.reservedSeats.map((reservedSeat) => (
                                        <span
                                            key={reservedSeat.id}
                                            title={`Asiento ${reservedSeat.seat.name}`}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-blue-500 px-3 py-1 text-sm font-medium text-blue-500"
                                        >
                                            <Armchair className="h-4 w-4" aria-hidden="true" />
                                            {reservedSeat.seat.name}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className={`py-5 text-center ${secondaryClass}`}>
                                    <Armchair className="mx-auto mb-2 h-12 w-12" aria-hidden="true" />
                                    <p className="text-sm">{reservation.status === "REJECTED" || reservation.status === "DENIED"
                                        ? "No quedan asientos asociados a esta reserva"
                                        : "No hay asientos específicos asociados"}</p>
                                </div>
                            )}
                        </article>
                    </div>
                </div>

                <footer className={`flex shrink-0 flex-wrap items-center gap-2 border-t px-5 py-4 ${panelClass}`}>
                    <button
                        type="button"
                        onClick={() => {/* Lógica para mostrar QR */}}
                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold ${
                            isDark ? "border-slate-600 hover:bg-slate-800" : "border-slate-300 hover:bg-slate-100"
                        }`}
                    >
                        <QrCode className="h-4 w-4" aria-hidden="true" /> Ver QR
                    </button>
                    {reservation.status === "PENDING" && onStatusChange && (
                        <>
                            <button
                                type="button"
                                onClick={() => handleStatusChange("REJECTED")}
                                className="rounded-lg border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                            >
                                Rechazar
                            </button>
                            <button
                                type="button"
                                onClick={() => handleStatusChange("ACCEPTED")}
                                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                            >
                                Aceptar
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        className="ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Cerrar
                    </button>
                </footer>
            </section>
        </div>
    );
};
