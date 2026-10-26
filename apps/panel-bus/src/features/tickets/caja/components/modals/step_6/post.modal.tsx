// PostVentaModal.tsx
import type { PostVentaReservationResponse } from "../../../interface/post.interface";
import {
    AlertTriangle,
    CheckCircle,
    FileText,
    Ticket,
    X
} from "lucide-react";

interface PostVentaModalProps {
    theme: any;
    open: boolean;
    onClose: () => void;
    cliente: any;
    rutaSeleccionada: any;
    busSeleccionado: any;
    asientosSeleccionados: { id: string; name: string }[];
    encomiendas: any[];
    metodoPago: any;
    tipoComprobante: string;
    totalGeneralPersonalizado: number;
    subtotal: number;
    igv: number;
    operacionesGravadas: number;
    descuento: number;
    precioAsientoActual: number;
    totalAsientosPersonalizado: number;
    selectedCashier: any;
    getRucCliente: () => string;
    getRazonSocialCliente: () => string;
    numeroBoleta?: string;
    numeroTicket?: string;
    responseData?: PostVentaReservationResponse | null;
}

const PostVentaModal = ({
    theme,
    open,
    onClose,
    tipoComprobante,
    totalGeneralPersonalizado,
    selectedCashier,
    numeroBoleta,
    numeroTicket,
    responseData,
}: PostVentaModalProps) => {
    if (!open) return null;

    const primary = theme.palette.primary.main;
    const success = theme.palette.success.main;

    const fechaActual = new Date().toLocaleString("es-PE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });

    const comprobantePendiente = responseData?.invoiceStatus === "REVIEW";
    const numeroComprobante = comprobantePendiente
        ? "Pendiente de verificación"
        : (responseData?.numero_comprobante || numeroBoleta || "Sin número confirmado");

    const abrirTicket = () => {
        if (!responseData?.print?.ticket) return;

        const pdfUrl =
            `http://localhost:3000/post/comprobante?url=${encodeURIComponent(
                responseData.print.ticket
            )}`;

        window.open(pdfUrl, "_blank");
    };

    const abrirComprobante = () => {
        if (!responseData?.print?.a4) return;

        const pdfUrl =
            `http://localhost:3000/post/comprobante?url=${encodeURIComponent(
                responseData.print.a4
            )}`;

        window.open(pdfUrl, "_blank");
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div
                className="rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div
                    className="flex justify-between items-center px-5 py-3 border-b"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <h3 className="text-base font-semibold">{comprobantePendiente ? "Venta registrada · comprobante pendiente" : "Venta completada"}</h3>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="px-5 py-6">
                    <div className="flex justify-center mb-4">
                        <div
                            className="flex items-center justify-center w-16 h-16 rounded-full"
                            style={{ backgroundColor: success + "20" }}
                        >
                            {comprobantePendiente
                            ? <AlertTriangle size={36} style={{ color: theme.palette.warning.main }} />
                            : <CheckCircle size={36} style={{ color: success }} /> }
                        </div>
                    </div>

                    <p className="text-center text-sm mb-5" style={{ color: theme.palette.text.secondary }}>
                        {responseData?.message || "¡Venta registrada correctamente!"}
                    </p>
                    {responseData?.reservationId && (
                        <p className="text-center text-xs font-mono mb-4 break-all">
                            ID de reserva: {responseData.reservationId}
                        </p>
                    )}

                    <div className="space-y-2 text-sm mb-6">
                        <div className="flex justify-between">
                            <span style={{ color: theme.palette.text.secondary }}>N° Comprobante:</span>
                            <span className="font-mono font-medium">{numeroComprobante}</span>
                        </div>
                        <div className="flex justify-between">
                            <span style={{ color: theme.palette.text.secondary }}>N° Ticket:</span>
                            <span className="font-mono font-medium">{comprobantePendiente ? "No emitido" : (numeroTicket || "Sin número confirmado")}</span>
                        </div>
                        <div className="flex justify-between">
                            <span style={{ color: theme.palette.text.secondary }}>Fecha y Hora:</span>
                            <span>{fechaActual}</span>
                        </div>
                        <div className="flex justify-between">
                            <span style={{ color: theme.palette.text.secondary }}>Estado:</span>
                            <span style={{ color: comprobantePendiente ? theme.palette.warning.main : success }}>
                                {comprobantePendiente ? "Venta confirmada; comprobante por revisar" : "Completado"}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span style={{ color: theme.palette.text.secondary }}>Caja:</span>
                            <span>{selectedCashier?.name || "Caja interna fact"} - {selectedCashier?.code || "0013"}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t" style={{ borderColor: theme.palette.divider }}>
                            <span className="font-bold">Total:</span>
                            <span className="font-bold" style={{ color: primary }}>S/ {totalGeneralPersonalizado.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="flex gap-3 mb-4">
                        <button
                            onClick={abrirComprobante}
                            disabled={!responseData?.print?.a4}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                backgroundColor: success,
                                color: "#fff",
                            }}
                        >
                            <FileText size={18} />
                            Ver {tipoComprobante === "01" ? "Factura" : "Boleta"}
                        </button>
                        <button
                            onClick={abrirTicket}
                            disabled={!responseData?.print?.ticket}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                backgroundColor: primary,
                                color: "#fff",
                            }}
                        >
                            <Ticket size={18} />
                            Ver Ticket
                        </button>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full py-3 rounded-xl font-medium transition-all hover:opacity-80"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Nueva Venta
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PostVentaModal;