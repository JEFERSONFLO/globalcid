import { CheckCircle, Printer } from "lucide-react"
import type { MyCashiersResponse } from "../../interface/caja.interface"


interface SummaryViewProps {
    theme: any
    selectedCashier: MyCashiersResponse | null
    cashiers: MyCashiersResponse[]
    imprimirTicket: () => void
    resetearVenta: () => void
    setMostrarResumen: (param: boolean) => void
}
const SummaryView = ({
    theme, selectedCashier, cashiers,
    imprimirTicket, resetearVenta, setMostrarResumen

}: SummaryViewProps) => {

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div
                className="w-full max-w-2xl rounded-xl p-8"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
            >
                <div className="text-center mb-8">
                    <CheckCircle size={64} className="mx-auto mb-4 text-green-500" />
                    <h2 className="text-2xl font-bold">¡Venta Completada!</h2>
                    <p
                        className="mt-2"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        La venta ha sido registrada exitosamente
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-8">
                    <div
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.action.hover }}
                    >
                        <p
                            className="text-sm"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Número de Ticket
                        </p>
                        <p className="text-2xl font-bold">
                            T-{Date.now().toString().slice(-6)}
                        </p>
                    </div>
                    <div
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.action.hover }}
                    >
                        <p
                            className="text-sm"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Fecha y Hora
                        </p>
                        <p className="text-lg font-bold">
                            {new Date().toLocaleString("es-PE")}
                        </p>
                    </div>
                    {selectedCashier && (
                        <div
                            className="p-4 rounded-lg col-span-2"
                            style={{ backgroundColor: theme.palette.action.hover }}
                        >
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Caja
                            </p>
                            <p className="text-lg font-bold">
                                {selectedCashier.name} - {selectedCashier.code}
                                {cashiers.length === 1 && " (Selección automática)"}
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex justify-center gap-4">
                    <button
                        onClick={imprimirTicket}
                        className="px-6 py-3 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: "white",
                        }}
                    >
                        <Printer className="inline mr-2" size={18} />
                        Imprimir Ticket
                    </button>
                    <button
                        onClick={resetearVenta}
                        className="px-6 py-3 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Nueva Venta
                    </button>
                    <button
                        onClick={() => setMostrarResumen(false)}
                        className="px-6 py-3 rounded-lg font-medium"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    )

}
export default SummaryView