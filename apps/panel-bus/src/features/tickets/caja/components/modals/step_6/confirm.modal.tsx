import { AlertCircle, FileText, X } from "lucide-react";
import { useEffect, useState } from "react";

interface ConfirmVentaModalProps {
    theme: any;
    open: boolean;
    isSaving: boolean;
    cliente: any;
    rutaSeleccionada: any;
    metodoPago: any;
    tipoComprobante: string;
    asientosSeleccionados: { id: string; name: string }[];
    encomiendas: any[];
    totalGeneralPersonalizado: number;
    getRucCliente: () => string;
    getRazonSocialCliente: () => string;
    generarJSONVenta: () => object;
    onClose: () => void;
    onConfirm: () => void;
}

const ConfirmVentaModal = ({
    theme,
    open,
    isSaving,
    cliente,
    rutaSeleccionada,
    metodoPago,
    tipoComprobante,
    asientosSeleccionados,
    encomiendas,
    totalGeneralPersonalizado,
    getRucCliente,
    getRazonSocialCliente,
   /*  generarJSONVenta, */
    onClose,
    onConfirm,
}: ConfirmVentaModalProps) => {
    const [cobroVerificado, setCobroVerificado] = useState(false);
    useEffect(() => { if (open) setCobroVerificado(false); }, [open]);
    if (!open) return null;

    const asientosNumeros = asientosSeleccionados.map((a) => a.name).join(", ");
    const isFactura = tipoComprobante === "01";
    const razonSocial = getRazonSocialCliente();
    const rucCliente = getRucCliente();

    return (
        <div className="fixed inset-0 bg-black/50 bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div
                className="rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div
                    className="flex justify-between items-center px-5 py-4 border-b"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <div className="flex items-center gap-2">
                        <FileText size={20} style={{ color: theme.palette.primary.main }} />
                        <h3 className="text-lg font-bold">Confirmar Venta</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="px-5 py-4 max-h-[65vh] overflow-y-auto">
                    <div
                        className="rounded-lg p-3 mb-5 flex items-start gap-2"
                        style={{
                            backgroundColor: theme.palette.warning?.light + "20" || "#FFF3E0",
                            borderLeft: `3px solid ${theme.palette.warning?.main || "#FF9800"}`,
                        }}
                    >
                        <AlertCircle size={16} style={{ color: theme.palette.warning?.main || "#FF9800" }} className="shrink-0 mt-0.5" />
                        <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                            <span className="font-semibold">⚠️ Revise bien la información</span> antes de confirmar la venta y emitir el comprobante.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span style={{ color: theme.palette.text.secondary }}>Cliente:</span>
                            <span className="font-medium text-right">
                                {cliente.firstName} {cliente.lastName}<br />
                                <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                    {cliente.documentType}: {cliente.documentNumber}
                                </span>
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span style={{ color: theme.palette.text.secondary }}>Comprobante:</span>
                            <span className="font-medium">{isFactura ? "FACTURA" : "BOLETA"}</span>
                        </div>

                        {isFactura && rucCliente && (
                            <>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: theme.palette.text.secondary }}>RUC:</span>
                                    <span className="font-medium">{rucCliente}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: theme.palette.text.secondary }}>Razón Social:</span>
                                    <span className="font-medium text-right">{razonSocial || cliente.firstName + " " + cliente.lastName}</span>
                                </div>
                            </>
                        )}

                        <div className="border-t my-2" style={{ borderColor: theme.palette.divider }}></div>

                        <div className="flex justify-between text-sm">
                            <span style={{ color: theme.palette.text.secondary }}>Ruta:</span>
                            <span className="font-medium text-right">
                                {rutaSeleccionada?.origin} → {rutaSeleccionada?.destination}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span style={{ color: theme.palette.text.secondary }}>Asientos:</span>
                            <span className="font-medium text-right">
                                {asientosNumeros || "Ninguno"} <span className="text-xs">({asientosSeleccionados.length} pax)</span>
                            </span>
                        </div>

                        <div className="border-t my-2" style={{ borderColor: theme.palette.divider }}></div>

                        <div className="flex justify-between text-sm">
                            <span style={{ color: theme.palette.text.secondary }}>Método de pago:</span>
                            <span className="font-medium">{metodoPago?.descripcion}</span>
                        </div>

                        {encomiendas.length > 0 && (
                            <div className="flex justify-between text-sm">
                                <span style={{ color: theme.palette.text.secondary }}>Encomiendas:</span>
                                <span className="font-medium">{encomiendas.length} unidad(es)</span>
                            </div>
                        )}

                        <div className="border-t my-2" style={{ borderColor: theme.palette.divider }}></div>

                        <div className="flex justify-between items-center pt-1">
                            <span className="text-base font-bold">TOTAL:</span>
                            <span className="text-xl font-bold" style={{ color: theme.palette.primary.main }}>
                                S/ {totalGeneralPersonalizado.toFixed(2)}
                            </span>
                        </div>
                    </div>
                </div>

                <label className="flex items-start gap-2 px-5 pb-3 text-sm cursor-pointer">
                    <input
                        type="checkbox"
                        checked={cobroVerificado}
                        onChange={(e) => setCobroVerificado(e.target.checked)}
                        disabled={isSaving}
                        className="mt-1"
                    />
                    <span>Confirmo que recibí el dinero o verifiqué el pago mediante el medio seleccionado. La venta quedará confirmada inmediatamente.</span>
                </label>

                <div
                    className="px-5 py-4 border-t flex gap-3"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <button
                        onClick={onClose}
                        disabled={isSaving}
                        className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isSaving || !cobroVerificado}
                        className="flex-1 px-4 py-2.5 rounded-lg text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                        style={{ backgroundColor: theme.palette.success?.main || "#4CAF50" }}
                    > {isSaving ? "Registrando..." : "Confirmar Venta"}
                        {/*  {isSaving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Guardando...
                            </>
                        ) : (
                            <>
                                <CheckCircle size={18} />
                                Confirmar Venta
                            </>
                        )} */}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmVentaModal;