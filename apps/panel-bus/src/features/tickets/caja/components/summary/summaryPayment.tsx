import {
    Calculator,
    Ticket,
    User,
    Package,
    User as UserIcon,
    FileText,
    Ruler,
    Scale
} from "lucide-react";
import type { MyCashiersResponse } from "../../interface/caja.interface";
import type { ClientResponse } from "../../../clients/interfaces/client.interface";
import type { RoutesResponse } from "../../../../Buses/types/Route.type";
import type { BusResponse } from "../../interface/bus.interface";
import type { Encomiendas } from "../../interface/post.interface";

// Interface para asientos seleccionados
interface AsientoSeleccionado {
    id: string;
    name: string;
}

interface SummaryPaymentProps {
    theme: any
    selectedCashier: MyCashiersResponse | null
    cashiers: MyCashiersResponse[]
    cliente: ClientResponse
    rutaSeleccionada: RoutesResponse
    busSeleccionado: BusResponse | null
    asientosSeleccionados: AsientoSeleccionado[]
    encomiendas: Encomiendas[]  // ← Tipo actualizado
    step: number
    metodoPago: string
    pagoCon: string
    setPagoCon: (param: string) => void
    calcularCambio: () => void
    cambio: number
    totalGeneral: number
}

const SummaryPayment = (
    { theme, selectedCashier, cashiers, cliente, rutaSeleccionada, asientosSeleccionados, busSeleccionado, encomiendas, step, metodoPago, pagoCon, calcularCambio, cambio, setPagoCon, totalGeneral }
        : SummaryPaymentProps) => {

    // Calcular precio total por asiento
    const precioAsiento = busSeleccionado ? Number(busSeleccionado.price) : 0;
    const totalAsientos = asientosSeleccionados.length * precioAsiento;

    // Total de encomiendas (ya viene calculado desde Step5)
    const totalEncomiendas = encomiendas.reduce((sum, enc) => sum + enc.totalPrice, 0);

    // Formatear dimensiones
    const formatearDimensiones = (enc: Encomiendas) => {
        const dimensiones = [];
        if (enc.length) dimensiones.push(`L:${enc.length.toFixed(2)}m`);
        if (enc.width) dimensiones.push(`A:${enc.width.toFixed(2)}m`);
        if (enc.height) dimensiones.push(`Al:${enc.height.toFixed(2)}m`);
        return dimensiones.join(' × ');
    };

    return (
        <div className="space-y-6">
            {/* Resumen de compra */}
            <div
                className="rounded-xl p-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                    <Calculator size={24} />
                    Resumen
                </h2>

                {/* Información de la caja actual */}
                {selectedCashier && (
                    <div
                        className="mb-4 p-3 rounded-lg"
                        style={{ backgroundColor: theme.palette.action.hover }}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">Caja:</span>
                                <span className="text-sm">{selectedCashier.name}</span>
                            </div>
                            <span
                                className="text-xs px-2 py-1 rounded-full"
                                style={{
                                    backgroundColor: theme.palette.primary.main + "20",
                                    color: theme.palette.primary.main,
                                }}
                            >
                                {selectedCashier.code}
                                {cashiers.length === 1 && " (Automática)"}
                            </span>
                        </div>
                    </div>
                )}

                {/* Información del cliente */}
                {cliente && (
                    <div
                        className="mb-6 p-3 rounded-lg"
                        style={{ backgroundColor: theme.palette.action.hover }}
                    >
                        <div className="flex items-center gap-3">
                            <User
                                size={20}
                                style={{ color: theme.palette.text.secondary }}
                            />
                            <div>
                                <p className="font-medium">
                                    {cliente.firstName} {cliente.lastName}
                                </p>
                                <p
                                    className="text-sm"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    {cliente.documentType}: {cliente.documentNumber}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Detalle de la venta */}
                {rutaSeleccionada ? (
                    <div className="space-y-4">
                        {/* Información del viaje */}
                        <div
                            className="border-b pb-4"
                            style={{ borderColor: theme.palette.divider }}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="font-medium">Viaje</p>
                                    <p
                                        className="text-sm"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {rutaSeleccionada.origin} → {rutaSeleccionada.destination}
                                    </p>
                                    {rutaSeleccionada.name && (
                                        <p
                                            className="text-xs"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            {rutaSeleccionada.name}
                                        </p>
                                    )}
                                    {busSeleccionado && (
                                        <div className="mt-2">
                                            <p
                                                className="text-xs font-medium"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                Bus:
                                            </p>
                                            <p
                                                className="text-xs"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                {busSeleccionado.bus.plate} • {busSeleccionado.bus.type || "Estándar"} • {busSeleccionado.bus.seatsTotal} asientos
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <div className="text-right">
                                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                        Precio por asiento:
                                    </p>
                                    <span
                                        className="font-bold text-lg"
                                        style={{ color: theme.palette.primary.main }}
                                    >
                                        S/ {precioAsiento.toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {/* Asientos seleccionados */}
                            {asientosSeleccionados.length > 0 && (
                                <div className="mt-3">
                                    <p
                                        className="text-sm"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Asientos: {asientosSeleccionados.map(a => a.name).join(", ")}
                                    </p>
                                    <p className="text-sm font-medium mt-1">
                                        {asientosSeleccionados.length} × S/ {precioAsiento.toFixed(2)} = S/ {totalAsientos.toFixed(2)}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* ENCOMIENDAS - VERSIÓN SIN TABLA (cards) */}
                        {encomiendas.length > 0 && (
                            <div
                                className="border-b pb-4"
                                style={{ borderColor: theme.palette.divider }}
                            >
                                <p className="font-medium mb-3 flex items-center gap-2">
                                    <Package size={18} />
                                    Encomiendas ({encomiendas.length})
                                </p>
                                
                                {/* Lista de encomiendas como cards en lugar de tabla */}
                                <div className="space-y-3">
                                    {encomiendas.map((enc, index) => {
                                        const dimensionesStr = formatearDimensiones(enc);
                                        return (
                                            <div
                                                key={index}
                                                className="p-3 rounded-lg"
                                                style={{ backgroundColor: theme.palette.action.hover }}
                                            >
                                                {/* Cabecera de la card con descripción y precio */}
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="font-medium break-words flex-1 mr-2">
                                                        {enc.description || "Sin descripción"}
                                                    </div>
                                                    <div className="font-bold whitespace-nowrap" style={{ color: theme.palette.primary.main }}>
                                                        S/ {enc.totalPrice.toFixed(2)}
                                                    </div>
                                                </div>

                                                {/* Información del destinatario */}
                                                {enc.recipient && (
                                                    <div
                                                        className="text-xs mt-2 space-y-0.5"
                                                        style={{ color: theme.palette.text.secondary }}
                                                    >
                                                        <div className="flex items-center gap-1">
                                                            <UserIcon size={12} className="flex-shrink-0" />
                                                            <span className="break-words">{enc.recipient.fullName}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <FileText size={12} className="flex-shrink-0" />
                                                            <span className="break-words">DNI: {enc.recipient.identificationDocument}</span>
                                                        </div>
                                                        {enc.recipient.phoneNumber && (
                                                            <div className="break-words">
                                                                📞 {enc.recipient.phoneNumber}
                                                            </div>
                                                        )}
                                                        {enc.recipient.address && (
                                                            <div className="break-words">
                                                                📍 {enc.recipient.address}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Peso y dimensiones */}
                                                <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: theme.palette.text.secondary }}>
                                                    <div className="flex items-center gap-1">
                                                        <Scale size={12} className="flex-shrink-0" />
                                                        <span>{enc.weight} kg</span>
                                                    </div>
                                                    {dimensionesStr && (
                                                        <div className="flex items-center gap-1">
                                                            <Ruler size={12} className="flex-shrink-0" />
                                                            <span className="break-words">{dimensionesStr}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Subtotal de encomiendas */}
                                <div className="flex justify-between text-sm font-medium mt-3 pt-3 border-t"
                                    style={{ borderColor: theme.palette.divider }}>
                                    <span>Total encomiendas:</span>
                                    <span className="text-base" style={{ color: theme.palette.primary.main }}>
                                        S/ {totalEncomiendas.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Totales */}
                        <div className="pt-2">
                            <div className="space-y-2">
                                {totalAsientos > 0 && (
                                    <div className="flex justify-between">
                                        <span style={{ color: theme.palette.text.secondary }}>Pasajes:</span>
                                        <span>S/ {totalAsientos.toFixed(2)}</span>
                                    </div>
                                )}
                                {totalEncomiendas > 0 && (
                                    <div className="flex justify-between">
                                        <span style={{ color: theme.palette.text.secondary }}>Encomiendas:</span>
                                        <span>S/ {totalEncomiendas.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>

                            {/* Pago en efectivo (solo paso 6 en adelante) */}
                            {step >= 6 && metodoPago?.toLowerCase().includes("efectivo") && (
                                <div className="space-y-3 mt-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Pago con:
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={pagoCon}
                                            onChange={(e) => {
                                                setPagoCon(e.target.value);
                                                calcularCambio();
                                            }}
                                            placeholder="0.00"
                                            className="w-full px-3 py-2 rounded-lg"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                color: theme.palette.text.primary,
                                                border: `1px solid ${theme.palette.divider}`,
                                            }}
                                        />
                                    </div>

                                    {cambio > 0 && (
                                        <div
                                            className="p-3 rounded-lg"
                                            style={{ backgroundColor: theme.palette.success.main + "20" }}
                                        >
                                            <div className="flex justify-between">
                                                <span>Cambio:</span>
                                                <span className="font-bold" style={{ color: theme.palette.success.main }}>
                                                    S/ {cambio.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* TOTAL GENERAL */}
                            <div
                                className="flex justify-between items-center text-lg font-bold pt-4 border-t mt-4"
                                style={{ borderColor: theme.palette.divider }}
                            >
                                <span>TOTAL:</span>
                                <span className="text-2xl" style={{ color: theme.palette.primary.main }}>
                                    S/ {totalGeneral.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <Ticket size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium">Resumen de compra</p>
                        <p className="text-sm mt-2" style={{ color: theme.palette.text.secondary }}>
                            Complete los datos para ver el resumen
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SummaryPayment;