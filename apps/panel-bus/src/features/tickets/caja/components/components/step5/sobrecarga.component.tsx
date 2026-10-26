import { AlertCircle, AlertTriangle, Package } from "lucide-react"

interface SobrecargaStepseisPorps {
    theme: any,
    porcentajeCapacidadPeso: number,
    haySobrecarga: boolean
    haySobrecargaPeso: boolean,
    haySobrecargaCantidad: boolean,
    pesoTotalAcumulado: number,
    LIMITE_PESO_TOTAL: number,
    cantidadTotalPaquetes: number,
    LIMITE_CANTIDAD_PAQUETES: number
}

const SobrecargaStepseis = ({ theme, porcentajeCapacidadPeso, haySobrecarga, pesoTotalAcumulado, haySobrecargaPeso, LIMITE_PESO_TOTAL, haySobrecargaCantidad, cantidadTotalPaquetes, LIMITE_CANTIDAD_PAQUETES

}: SobrecargaStepseisPorps) => {

    return (
        <div
            className={`mb-6 p-4 rounded-lg border-2 ${haySobrecarga
                ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                : porcentajeCapacidadPeso > 70
                    ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20"
                    : "border-green-500 bg-green-50 dark:bg-green-900/20"
                }`}
            style={{
                borderColor: haySobrecarga
                    ? theme.palette.error.main
                    : porcentajeCapacidadPeso > 70
                        ? theme.palette.warning.main
                        : theme.palette.success.main,
            }}
        >
            <div className="flex items-center gap-2 mb-2">
                {haySobrecarga ? (
                    <AlertTriangle
                        size={20}
                        style={{ color: theme.palette.error.main }}
                    />
                ) : porcentajeCapacidadPeso > 70 ? (
                    <AlertCircle
                        size={20}
                        style={{ color: theme.palette.warning.main }}
                    />
                ) : (
                    <Package
                        size={20}
                        style={{ color: theme.palette.success.main }}
                    />
                )}
                <h4 className="font-semibold">
                    {haySobrecarga
                        ? "⚠️ SOBRECARGA DETECTADA"
                        : porcentajeCapacidadPeso > 70
                            ? "⚠️ Capacidad cercana al límite"
                            : "✅ Capacidad disponible"}
                </h4>
            </div>

            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span>Peso total acumulado:</span>
                    <span
                        className={`font-bold ${haySobrecargaPeso ? "text-red-600" : ""}`}
                    >
                        {pesoTotalAcumulado.toFixed(1)} kg / {LIMITE_PESO_TOTAL} kg
                    </span>
                </div>

                <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: theme.palette.divider }}
                >
                    <div
                        className="h-full transition-all duration-300"
                        style={{
                            width: `${porcentajeCapacidadPeso}%`,
                            backgroundColor: haySobrecargaPeso
                                ? theme.palette.error.main
                                : porcentajeCapacidadPeso > 70
                                    ? theme.palette.warning.main
                                    : theme.palette.success.main,
                        }}
                    />
                </div>

                <div className="flex justify-between">
                    <span>Cantidad de paquetes:</span>
                    <span
                        className={`font-bold ${haySobrecargaCantidad ? "text-red-600" : ""}`}
                    >
                        {cantidadTotalPaquetes} / {LIMITE_CANTIDAD_PAQUETES}
                    </span>
                </div>
            </div>
        </div>
    )

}
export default SobrecargaStepseis