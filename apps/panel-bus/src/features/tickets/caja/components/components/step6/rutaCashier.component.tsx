import { Edit2 } from "lucide-react";
import type { BusResponse } from "../../../interface/bus.interface";
import type { AsientoSeleccionado } from "../../Step/Step6";
import type { RoutesResponse } from "../../../../../Buses/types/Route.type";
import type { Encomiendas } from "../../../interface/post.interface";

interface RutaCashierStepseisProps {
    theme: any;
    busSeleccionado: BusResponse
    editandoPrecio: boolean
    precioTemporal: string
    setPrecioTemporal: (value: string) => void;
    guardarPrecio: () => void;
    cancelarEdicion: () => void;
    precioPersonalizado: number | null;
    precioAsientoActual: number;
    iniciarEdicionPrecio: () => void;
    restablecerPrecioOriginal: () => void;
    precioBaseAsiento: number;
    asientosSeleccionados: AsientoSeleccionado[]
    rutaSeleccionada: RoutesResponse
    asientosNumeros: string
    totalAsientosPersonalizado: number
    encomiendas: Encomiendas[]
    subtotal: number
    operacionesGravadas: number
    descuento: number
    igv: number
    totalGeneralPersonalizado: number
}
const RutaCashierStepseis = ({ theme, busSeleccionado, editandoPrecio, precioTemporal, setPrecioTemporal, guardarPrecio, cancelarEdicion, precioPersonalizado, precioAsientoActual, iniciarEdicionPrecio, restablecerPrecioOriginal, precioBaseAsiento, asientosSeleccionados, rutaSeleccionada, asientosNumeros, totalAsientosPersonalizado, encomiendas, subtotal, operacionesGravadas, igv, totalGeneralPersonalizado, descuento }: RutaCashierStepseisProps) => {
    return (
        <div className="space-y-4">
            <div
                className="border-b pb-4"
                style={{ borderColor: theme.palette.divider }}
            >
                {/* Información del Viaje */}
                <div className="mb-4">
                    {busSeleccionado && (
                        <div>
                            <h4
                                className="font-medium text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Bus seleccionado:
                            </h4>
                            <p className="text-sm mt-1">
                                {busSeleccionado.bus.plate} •{" "}
                                {busSeleccionado.bus.type || "Estándar"}
                            </p>
                            <p className="text-sm">
                                {busSeleccionado.bus.name || "Sin nombre"} •{" "}
                                {busSeleccionado.bus.seatsTotal} asientos
                            </p>
                        </div>
                    )}
                </div>

                {/* Precio editable */}
                <div className="flex justify-end pt-2">
                    <div className="text-right">
                        <p
                            className="text-sm"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Precio por asiento:
                        </p>
                        {editandoPrecio ? (
                            <div className="flex flex-col gap-2 mt-1">
                                <input
                                    type="number"
                                    step="0.01"
                                    value={precioTemporal}
                                    onChange={(e) => setPrecioTemporal(e.target.value)}
                                    className="w-32 px-2 py-1 rounded text-right"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.primary.main}`,
                                    }}
                                    autoFocus
                                />
                                <div className="flex gap-1">
                                    <button
                                        onClick={guardarPrecio}
                                        className="px-2 py-1 rounded text-xs"
                                        style={{
                                            backgroundColor: theme.palette.success.main,
                                            color: "white",
                                        }}
                                    >
                                        ✓
                                    </button>
                                    <button
                                        onClick={cancelarEdicion}
                                        className="px-2 py-1 rounded text-xs"
                                        style={{
                                            backgroundColor:
                                                theme.palette.error?.main || "#f44336",
                                            color: "white",
                                        }}
                                    >
                                        ✗
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 justify-end">
                                <span
                                    className={`font-bold text-lg ${precioPersonalizado !== null ? "text-orange-500" : ""}`}
                                    style={{
                                        color:
                                            precioPersonalizado !== null
                                                ? "#ff9800"
                                                : theme.palette.primary.main,
                                    }}
                                >
                                    S/ {precioAsientoActual.toFixed(2)}
                                </span>
                                <button
                                    onClick={iniciarEdicionPrecio}
                                    className="p-1 rounded hover:bg-gray-100 transition-colors"
                                    title="Modificar precio"
                                >
                                    <Edit2
                                        size={16}
                                        style={{ color: theme.palette.text.secondary }}
                                    />
                                </button>
                                {precioPersonalizado !== null && (
                                    <button
                                        onClick={restablecerPrecioOriginal}
                                        className="text-xs px-2 py-1 rounded"
                                        style={{
                                            backgroundColor:
                                                theme.palette.warning?.main + "20",
                                            color: theme.palette.warning?.main,
                                        }}
                                        title="Restablecer precio original"
                                    >
                                        Restaurar
                                    </button>
                                )}
                            </div>
                        )}
                        {precioPersonalizado !== null && !editandoPrecio && (
                            <p
                                className="text-xs mt-1"
                                style={{ color: theme.palette.text.disabled }}
                            >
                                Original: S/ {precioBaseAsiento.toFixed(2)}
                            </p>
                        )}
                    </div>
                </div>

                {/* Tabla de detalle con nuevo formato */}
                <div className="mt-6 overflow-x-auto">
                    <p className="text-sm font-medium mb-2">
                        Detalle del Comprobante:
                    </p>
                    <table className="w-full text-sm">
                        <thead>
                            <tr
                                className="border-b"
                                style={{ borderColor: theme.palette.divider }}
                            >
                                <th
                                    className="text-left py-2 px-2 font-medium"
                                    style={{ width: "60px" }}
                                >
                                    Cant.
                                </th>
                                <th className="text-left py-2 px-2 font-medium">
                                    Descripción
                                </th>
                                <th
                                    className="text-right py-2 px-2 font-medium"
                                    style={{ width: "120px" }}
                                >
                                    P. Unit.
                                </th>
                                <th
                                    className="text-right py-2 px-2 font-medium"
                                    style={{ width: "100px" }}
                                >
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {asientosSeleccionados.length > 0 && (
                                <tr
                                    className="border-b"
                                    style={{ borderColor: theme.palette.divider }}
                                >
                                    <td className="py-2 px-2 align-middle font-medium">
                                        {asientosSeleccionados.length}
                                    </td>
                                    <td className="py-2 px-2 align-middle">
                                        <div>
                                            SERVICIO DE TRANSPORTE DE PASAJEROS -{" "}
                                            {rutaSeleccionada.origin} a{" "}
                                            {rutaSeleccionada.destination}
                                            <div
                                                className="text-xs mt-1"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                Asientos: {asientosNumeros}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-2 px-2 text-right align-middle">
                                        S/ {precioAsientoActual.toFixed(2)}
                                    </td>
                                    <td className="py-2 px-2 text-right align-middle font-medium">
                                        S/ {totalAsientosPersonalizado.toFixed(2)}
                                    </td>
                                </tr>
                            )}

                            {/* Mostrar datos REALES de las encomiendas */}
                            {encomiendas.map((enc, index) => (
                                <tr
                                    key={index}
                                    className="border-b"
                                    style={{ borderColor: theme.palette.divider }}
                                >
                                    <td className="py-2 px-2 align-middle font-medium">
                                        1
                                    </td>
                                    <td className="py-2 px-2 align-middle">
                                        <div>
                                            {enc.description || "SERVICIO DE ENCOMIENDA"}
                                            <div
                                                className="text-xs mt-1"
                                                style={{ color: theme.palette.text.secondary }}
                                            >
                                                Peso: {enc.weight} kg | Destinatario:{" "}
                                                {enc.recipient.fullName}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-2 px-2 text-right align-middle">
                                        S/ {(enc.totalPrice || 0).toFixed(2)}
                                    </td>
                                    <td className="py-2 px-2 text-right align-middle font-medium">
                                        S/ {(enc.totalPrice || 0).toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Tabla de Totales con nuevo formato */}
                    <div className="mt-4">
                        <table className="w-full text-sm">
                            <tbody>
                                <tr
                                    className="border-t"
                                    style={{ borderColor: theme.palette.divider }}
                                >
                                    <td
                                        className="py-2 px-2 text-right font-medium"
                                        style={{ width: "70%" }}
                                    >
                                        SubTotal:
                                    </td>
                                    <td
                                        className="py-2 px-2 text-right font-medium"
                                        style={{ width: "30%" }}
                                    >
                                        S/ {subtotal.toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        className="py-1 px-2 text-right"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Op. Gravadas:
                                    </td>
                                    <td
                                        className="py-1 px-2 text-right"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        S/ {operacionesGravadas.toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        className="py-1 px-2 text-right"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Descuento (-):
                                    </td>
                                    <td
                                        className="py-1 px-2 text-right"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        S/ {descuento.toFixed(2)}
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        className="py-1 px-2 text-right"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        IGV (18%):
                                    </td>
                                    <td
                                        className="py-1 px-2 text-right"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        S/ {igv.toFixed(2)}
                                    </td>
                                </tr>
                                <tr
                                    className="border-t font-bold"
                                    style={{ borderColor: theme.palette.divider }}
                                >
                                    <td className="py-2 px-2 text-right text-base">
                                        TOTAL:
                                    </td>
                                    <td
                                        className="py-2 px-2 text-right text-base"
                                        style={{ color: theme.palette.primary.main }}
                                    >
                                        S/ {totalGeneralPersonalizado.toFixed(2)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default RutaCashierStepseis