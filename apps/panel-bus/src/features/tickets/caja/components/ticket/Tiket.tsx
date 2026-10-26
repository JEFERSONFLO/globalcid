import { Printer } from "lucide-react"
import type { MyCashiersResponse } from "../../interface/caja.interface"
import type { ClientResponse } from "../../../clients/interfaces/client.interface"
import type { RoutesResponse } from "../../../../Buses/types/Route.type"
import type { BusResponse } from "../../interface/bus.interface"

// Interface para asientos seleccionados
interface AsientoSeleccionado {
    id: string;
    name: string;
}

interface TiketViewProps {
    selectedCashier: MyCashiersResponse | null
    cashiers: MyCashiersResponse[]
    cliente: ClientResponse
    rutaSeleccionada: RoutesResponse
    busSeleccionado: BusResponse | null
    asientosSeleccionados: AsientoSeleccionado[] // ← Agregado
    encomiendas: any[] // ← Cambiado de string[] a any[]
    metodoPago: string
    pagoCon: string
    setMostrarTicket: (param: boolean) => void
    cambio?: number // ← Agregado
    totalAsientos?: number // ← Agregado
    totalEncomiendas?: number // ← Agregado
    totalGeneral?: number // ← Agregado
}

const TiketView = ({
    selectedCashier,
    cashiers,
    cliente,
    rutaSeleccionada,
    busSeleccionado,
    asientosSeleccionados,
    encomiendas,
    metodoPago,
    pagoCon,
    setMostrarTicket,
    cambio = 0,
    totalAsientos = 0,
    totalEncomiendas = 0,
    totalGeneral = 0
}: TiketViewProps) => {



    return (
        <div className="fixed inset-0 z-50 bg-white p-8 print:p-0">
            <div className="max-w-md mx-auto">
                {/* Cabecera del ticket */}
                <div className="text-center border-b-2 border-black pb-4 mb-4">
                    <h1 className="text-2xl font-bold">TERMINAL DE BUSES</h1>
                    <p className="text-sm">RUC: 20123456789</p>
                    <p className="text-sm">Av. Principal 123, Lima</p>
                    <p className="text-sm">Tel: (01) 234-5678</p>
                </div>

                {/* Información del ticket */}
                <div className="space-y-4">
                    <div className="flex justify-between border-b pb-2">
                        <span className="font-medium">Ticket N°:</span>
                        <span>T-{Date.now().toString().slice(-6)}</span>
                    </div>

                    <div className="flex justify-between border-b pb-2">
                        <span className="font-medium">Fecha:</span>
                        <span>{new Date().toLocaleDateString("es-PE")}</span>
                    </div>

                    <div className="flex justify-between border-b pb-2">
                        <span className="font-medium">Hora:</span>
                        <span>
                            {new Date().toLocaleTimeString("es-PE", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>
                    </div>

                    {selectedCashier && (
                        <div className="flex justify-between border-b pb-2">
                            <span className="font-medium">Caja:</span>
                            <span>
                                {selectedCashier.code} - {selectedCashier.name}
                                {cashiers.length === 1 && " (Auto)"}
                            </span>
                        </div>
                    )}

                    <div className="border-b pb-2">
                        <p className="font-medium">Cliente:</p>
                        <p>
                            {cliente?.firstName} {cliente?.lastName}
                        </p>
                        <p className="text-sm">
                            {cliente?.documentType}: {cliente?.documentNumber}
                        </p>
                    </div>

                    {rutaSeleccionada && (
                        <div className="border-b pb-2">
                            <p className="font-medium">Viaje:</p>
                            <p>
                                {rutaSeleccionada.origin} → {rutaSeleccionada.destination}
                            </p>
                            <p className="text-sm">Bus: {busSeleccionado?.bus.plate || busSeleccionado?.bus.name}</p>
                            <p className="text-sm">
                                Asientos: {asientosSeleccionados.map(a => a.name).join(", ")}
                            </p>
                        </div>
                    )}

                    {/* Detalles de pago */}
                    <div className="space-y-2 border-b pb-2">
                        <div className="flex justify-between">
                            <span>Pasajes:</span>
                            <span>S/ {totalAsientos.toFixed(2)}</span>
                        </div>

                        {encomiendas.length > 0 && (
                            <div className="flex justify-between">
                                <span>Encomiendas:</span>
                                <span>S/ {totalEncomiendas.toFixed(2)}</span>
                            </div>
                        )}

                        <div className="flex justify-between font-bold">
                            <span>TOTAL:</span>
                            <span>S/ {totalGeneral.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                            <span>Pago:</span>
                            <span>{metodoPago.toUpperCase()}</span>
                        </div>

                        {metodoPago === "efectivo" && pagoCon && (
                            <>
                                <div className="flex justify-between text-sm">
                                    <span>Recibido:</span>
                                    <span>S/ {parseFloat(pagoCon).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Cambio:</span>
                                    <span>S/ {cambio.toFixed(2)}</span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Footer del ticket */}
                    <div className="text-center text-sm pt-4">
                        <p className="font-bold">¡GRACIAS POR SU COMPRA!</p>
                        <p>Presentar este ticket al abordar</p>
                        <p>Conserve su ticket durante el viaje</p>
                        <p className="mt-4">*** Ticket generado electrónicamente ***</p>
                    </div>
                </div>

                {/* Botones de control (solo visibles fuera de impresión) */}
                <div className="flex justify-center gap-4 mt-8 print:hidden">
                    <button
                        onClick={() => window.print()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                    >
                        <Printer className="inline mr-2" size={18} />
                        Imprimir
                    </button>
                    <button
                        onClick={() => setMostrarTicket(false)}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    )
}
export default TiketView