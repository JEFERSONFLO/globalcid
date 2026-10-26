import { useState, type FormEvent } from "react";
import { recuperarVentaCaja } from "../services/caja.service";
import type { CajaSaleRecovery as RecoveredSale } from "../interface/post.interface";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Consulta de solo lectura. No reenvía comprobantes ni genera pagos. */
export default function CajaSaleRecovery() {
  const [reservationId, setReservationId] = useState("");
  const [sale, setSale] = useState<RecoveredSale | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const buscar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setSale(null);
    setError("");
    const id = reservationId.trim();
    if (!uuidPattern.test(id)) {
      setError("Introduce un ID de reserva válido (UUID).");
      return;
    }
    setLoading(true);
    try {
      setSale(await recuperarVentaCaja(id));
    } catch {
      setError("No se encontró una venta cobrada de esta empresa con ese ID. Comprueba el identificador.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border p-4 space-y-3" aria-label="Recuperación de venta de caja">
      <h3 className="font-semibold">Recuperar una venta ya cobrada</h3>
      <p className="text-sm opacity-80">
        Si falló la emisión del comprobante, consulta la venta por su ID.
        No vuelvas a cobrar ni registres otra reserva.
      </p>
      <form onSubmit={buscar} className="flex flex-wrap items-center gap-2">
        <input
          aria-label="ID de reserva de caja"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 bg-transparent"
          value={reservationId}
          onChange={(event) => { setReservationId(event.target.value); setSale(null); setError(""); }}
          placeholder="ID de reserva (UUID)"
          autoComplete="off"
        />
        <button type="submit" disabled={loading} className="rounded-lg border px-4 py-2 disabled:opacity-50">
          {loading ? "Consultando..." : "Consultar venta"}
        </button>
      </form>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {sale && (
        <div className="rounded-lg border p-3 space-y-2 text-sm" aria-live="polite">
          <p><strong>Reserva:</strong> <span className="break-all font-mono">{sale.reservationId}</span></p>
          <p><strong>Estado:</strong> {sale.reservationStatus} · <strong>Bus:</strong> {sale.busPlate}</p>
          <p><strong>Fecha de venta:</strong> {new Date(sale.createdAt).toLocaleString("es-PE")}</p>
          <p><strong>Cliente:</strong> {sale.client ? `${sale.client.firstName} ${sale.client.lastName} (${sale.client.documentNumber})` : "Sin cliente de caja"}</p>
          <p><strong>Asientos:</strong> {sale.seats.join(", ") || "Sin asientos"}</p>
          <p><strong>Total registrado:</strong> {sale.totalPrice === null ? "No disponible" : `S/ ${sale.totalPrice.toFixed(2)}`}</p>
          <p><strong>Cobros aprobados en caja:</strong> S/ {sale.paidAmount.toFixed(2)} ({sale.payments.length} registro(s))</p>
          {sale.payments.map((payment) => (
            <p key={payment.id} className="break-all text-xs">
              Pago {payment.id} · {payment.method} · S/ {payment.amount.toFixed(2)}
            </p>
          ))}
          {sale.requiresPaymentReview && (
            <p role="alert" className="font-semibold text-red-600">
              Atención: existe una diferencia o anomalía en los registros de cobro. Revisar manualmente.
            </p>
          )}
          <p role="alert" className="rounded-lg border border-amber-500 p-2">
            <strong>Comprobante: sin verificación.</strong> GLOBALCID no conoce si FAT ya emitió la boleta o factura.
            Comprueba en FAT antes de cualquier nueva emisión. Esta consulta no reintenta facturar ni cobra de nuevo.
          </p>
        </div>
      )}
    </section>
  );
}
