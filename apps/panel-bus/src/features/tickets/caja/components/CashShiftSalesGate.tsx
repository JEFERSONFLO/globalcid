import { useTheme } from "@mui/material";
import { AlertCircle, CheckCircle2, Clock3, RefreshCw, Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { MyCashiersResponse } from "../interface/caja.interface";
import { openCashShift, type CashShiftResponse } from "../../../Caja/services/cash-shift.service";

interface Props {
  cashier: MyCashiersResponse | null;
  isLoadingCashiers: boolean;
  shift: CashShiftResponse | null | undefined;
  isLoading: boolean;
  isFetching: boolean;
  error: unknown;
  onRefresh: () => void;
  onOpened: () => Promise<void>;
}

const validMoney = /^(?:0|[1-9]\d{0,9})(?:[.,]\d{1,2})?$/;
const errorText = (error: unknown) => {
  if (error && typeof error === "object" && "response" in error) {
    const message = (error as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
    if (message) return Array.isArray(message) ? message.join(". ") : message;
  }
  return error instanceof Error ? error.message : "No se pudo consultar el turno.";
};

export default function CashShiftSalesGate({
  cashier, isLoadingCashiers, shift, isLoading, isFetching, error, onRefresh, onOpened,
}: Props) {
  const theme = useTheme();
  const [initial, setInitial] = useState("0.00");
  const [saving, setSaving] = useState(false);
  const [openError, setOpenError] = useState("");
  const opened = !error && shift?.status === "OPEN";

  const handleOpen = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cashier || saving || opened) return;
    if (!validMoney.test(initial.trim())) {
      setOpenError("Introduce un fondo inicial válido, con máximo dos decimales.");
      return;
    }
    setSaving(true);
    setOpenError("");
    try {
      await openCashShift(cashier.id, initial.trim().replace(",", "."));
      await onOpened();
    } catch (e) {
      setOpenError(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="Apertura de turno"
      className="rounded-xl border p-4 md:p-5 space-y-3"
      style={{ backgroundColor: theme.palette.background.paper, borderColor: theme.palette.divider }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Wallet size={22} style={{ color: theme.palette.primary.main }} />
          <div>
            <h2 className="font-semibold">Turno de caja</h2>
            <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
              {cashier ? `${cashier.code} · ${cashier.name} · ${cashier.terminal.name}` : "Sin caja seleccionada"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span role="status" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ color: opened ? theme.palette.success.main : theme.palette.warning.main, backgroundColor: (opened ? theme.palette.success.main : theme.palette.warning.main) + "18" }}>
            {opened ? <CheckCircle2 size={14} /> : <Clock3 size={14} />}
            {opened ? "Turno abierto" : isLoading && cashier ? "Consultando..." : "Turno no disponible"}
          </span>
          <button type="button" onClick={onRefresh} disabled={!cashier || saving || isFetching}
            title="Actualizar estado del turno"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs disabled:opacity-50"
            style={{ borderColor: theme.palette.divider }}>
            <RefreshCw size={14} /> Actualizar estado
          </button>
        </div>
      </div>

      {isLoadingCashiers || (cashier && isLoading) ? (
        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>Consultando cajas y turnos...</p>
      ) : !cashier ? (
        <p role="alert" className="text-sm" style={{ color: theme.palette.warning.main }}>
          No tienes ninguna caja asignada. Solicita una asignación para esta terminal.
        </p>
      ) : error ? (
        <p role="alert" className="flex items-start gap-2 text-sm" style={{ color: theme.palette.error.main }}>
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          No se pudo verificar el turno: {errorText(error)}. Utiliza «Actualizar estado» para reintentar.
        </p>
      ) : opened ? (
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <span>Abierto: <strong>{new Date(shift.openedAt).toLocaleString("es-PE")}</strong></span>
          <span>Fondo inicial: <strong>S/ {Number(shift.openingAmount).toFixed(2)}</strong></span>
          <span className="text-xs" style={{ color: theme.palette.text.secondary }}>Los retiros y cierres se gestionan desde Cajas.</span>
        </div>
      ) : (
        <form onSubmit={(event) => { void handleOpen(event); }} className="flex flex-wrap gap-3 items-end">
          <label className="text-sm min-w-[190px]">
            <span className="block mb-1">Fondo inicial (S/)</span>
            <input type="text" inputMode="decimal" value={initial} disabled={saving}
              onChange={(e) => { setInitial(e.target.value); setOpenError(""); }}
              className="w-full rounded-lg border px-3 py-2"
              style={{ borderColor: theme.palette.divider, backgroundColor: theme.palette.background.default, color: theme.palette.text.primary }} />
          </label>
          <button type="submit" disabled={saving || isFetching}
            className="rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
            style={{ backgroundColor: theme.palette.primary.main, color: theme.palette.primary.contrastText }}>
            {saving ? "Abriendo..." : "Abrir turno"}
          </button>
          <p className="w-full text-xs" style={{ color: theme.palette.text.secondary }}>
            El formulario de venta se habilita después de confirmar la apertura en el servidor.
          </p>
        </form>
      )}
      {openError && <p role="alert" className="text-sm" style={{ color: theme.palette.error.main }}>{openError}</p>}
      <p className="text-xs" style={{ color: theme.palette.warning.main }}>
        Los cobros de pasajes y encomiendas todavía no se suman automáticamente al saldo de este turno.
      </p>
    </section>
  );
}
