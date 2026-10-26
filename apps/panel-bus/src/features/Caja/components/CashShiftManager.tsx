import { useTheme } from '@mui/material';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowDownCircle, ArrowUpCircle, ChevronDown, ChevronUp, Clock3, RefreshCw, Wallet } from 'lucide-react';
import type { Caja } from '../interfaces/caja.interface';
import {
  cashShiftHistory,
  closeCashShift,
  currentCashShift,
  openCashShift,
  registerManualMovement,
  type CashShiftResponse,
} from '../services/cash-shift.service';

interface Props { cajas: Caja[] }

const validMoney = (value: string) => /^\d{1,10}(?:\.\d{1,2})?$/.test(value);
const showAmount = (value: string | null | undefined) => `S/ ${Number(value || '0').toFixed(2)}`;
const errorText = (e: unknown) => {
  if (e && typeof e === 'object' && 'response' in e) {
    const axiosError = e as { response?: { data?: { message?: string | string[] } } };
    const message = axiosError.response?.data?.message;
    if (message) return Array.isArray(message) ? message.join(', ') : message;
  }
  return e instanceof Error ? e.message : 'No se pudo completar la operación.';
};

export default function CashShiftManager({ cajas }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [cashRegisterId, setCashRegisterId] = useState('');
  const [shift, setShift] = useState<CashShiftResponse | null>(null);
  const [history, setHistory] = useState<CashShiftResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openingAmount, setOpeningAmount] = useState('0.00');
  const [movementType, setMovementType] = useState<'IN' | 'OUT'>('IN');
  const [movementAmount, setMovementAmount] = useState('');
  const [movementConcept, setMovementConcept] = useState('');
  const [countedAmount, setCountedAmount] = useState('');
  const [closeConfirmation, setCloseConfirmation] = useState(false);

  useEffect(() => {
    if (cashRegisterId && cajas.some((c) => c.id === cashRegisterId)) return;
    setCashRegisterId(cajas[0]?.id || '');
  }, [cajas, cashRegisterId]);

  const refresh = useCallback(async () => {
    if (!cashRegisterId) { setShift(null); setHistory([]); return; }
    setLoading(true);
    setError('');
    try {
      const [current, previous] = await Promise.all([
        currentCashShift(cashRegisterId),
        cashShiftHistory(cashRegisterId),
      ]);
      setShift(current);
      setHistory(previous);
    } catch (e) { setError(errorText(e)); }
    finally { setLoading(false); }
  }, [cashRegisterId]);

  useEffect(() => {
    if (open) void refresh();
  }, [open, refresh]);

  const perform = async (action: () => Promise<unknown>, message: string) => {
    if (saving) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      await action();
      await refresh();
      setSuccess(message);
      return true;
    } catch (e) { setError(errorText(e)); return false; }
    finally { setSaving(false); }
  };

  const handleOpen = (event: FormEvent) => {
    event.preventDefault();
    if (!cashRegisterId || !validMoney(openingAmount)) { setError('Indica un fondo inicial válido.'); return; }
    void perform(() => openCashShift(cashRegisterId, openingAmount), 'Turno abierto correctamente.');
  };
  const handleMovement = (event: FormEvent) => {
    event.preventDefault();
    if (!shift || !validMoney(movementAmount) || Number(movementAmount) <= 0 || movementConcept.trim().length < 3) {
      setError('Indica un monto positivo y un motivo de al menos 3 caracteres.'); return;
    }
    void perform(
      () => registerManualMovement(shift.id, { type: movementType, amount: movementAmount, concept: movementConcept.trim() }),
      'Movimiento de efectivo registrado.',
    ).then((ok) => { if (ok) { setMovementAmount(''); setMovementConcept(''); } });
  };
  const handleClose = (event: FormEvent) => {
    event.preventDefault();
    if (!shift || !validMoney(countedAmount) || !closeConfirmation) {
      setError('Introduce el efectivo contado y confirma el alcance del arqueo.'); return;
    }
    void perform(() => closeCashShift(shift.id, countedAmount), 'Turno cerrado. Consulta su registro histórico.')
      .then((ok) => { if (ok) { setCloseConfirmation(false); setCountedAmount(''); } });
  };

  const surface = theme.palette.background.paper;
  const line = theme.palette.divider;
  const secondary = theme.palette.text.secondary;
  const primary = theme.palette.primary.main;
  const inputStyle = { border: `1px solid ${line}`, backgroundColor: theme.palette.background.default, color: theme.palette.text.primary };
  const btnStyle = { backgroundColor: primary, color: theme.palette.primary.contrastText };
  const selectedCaja = cajas.find((c) => c.id === cashRegisterId);

  return (
    <section className="rounded-xl border" style={{ backgroundColor: surface, borderColor: line }} aria-label="Turnos de caja">
      <button
        type="button"
        className="w-full flex items-center justify-between text-left p-4 md:p-5"
        onClick={() => setOpen((v) => !v)} aria-expanded={open}
      >
        <span className="flex items-center gap-3">
          <Wallet size={22} style={{ color: primary }} />
          <span>
            <strong className="block">Turnos y arqueo de efectivo</strong>
            <span className="block text-xs mt-1" style={{ color: secondary }}>Aperturas y movimientos manuales independientes por caja</span>
          </span>
        </span>
        {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
      {open && (
        <div className="p-4 md:p-5 border-t space-y-4" style={{ borderColor: line }}>
          <div className="rounded-lg border px-3 py-3 text-sm" style={{ borderColor: theme.palette.warning.main, color: theme.palette.text.primary }} role="note">
            <strong>Etapa 1: solo movimientos manuales.</strong> Los cobros de pasajes y encomiendas todavía no se suman automáticamente.
            El saldo y las diferencias aquí mostradas <strong>no son un arqueo integral de ventas</strong>.
          </div>
          <div className="flex flex-wrap gap-2 items-end">
            <label className="flex-1 min-w-[220px] text-sm">
              <span className="block mb-1 font-medium">Caja y terminal</span>
              <select className="w-full rounded-lg px-3 py-2" style={inputStyle} value={cashRegisterId}
                onChange={(e) => { setCashRegisterId(e.target.value); setShift(null); setHistory([]); setSuccess(''); }}>
                {cajas.map((caja) => <option key={caja.id} value={caja.id}>{caja.code} · {caja.name} · {caja.terminal.name}</option>)}
              </select>
            </label>
            <button className="rounded-lg border px-3 py-2 inline-flex items-center gap-2" style={{ borderColor: line }} onClick={() => void refresh()} disabled={loading || saving || !cashRegisterId}>
              <RefreshCw size={16} /> Actualizar
            </button>
          </div>
          {error && <p role="alert" className="text-sm px-3 py-2 rounded-lg" style={{ backgroundColor: theme.palette.error.main + '18', color: theme.palette.error.main }}>{error}</p>}
          {success && <p className="text-sm px-3 py-2 rounded-lg" role="status" style={{ backgroundColor: theme.palette.success.main + '18', color: theme.palette.success.main }}>{success}</p>}
          {loading ? <p className="text-sm" style={{ color: secondary }}>Consultando el estado de la caja...</p> : !selectedCaja ? (
            <p className="text-sm" style={{ color: secondary }}>No se encontraron cajas en esta página. Selecciona otra página para administrarlas.</p>
          ) : !shift ? (
            <form onSubmit={handleOpen} className="space-y-3 rounded-lg border p-4" style={{ borderColor: line }}>
              <div><strong>Sin turno abierto</strong><p className="text-xs mt-1" style={{ color: secondary }}>La caja puede abrir un nuevo turno con su fondo inicial.</p></div>
              <label className="block text-sm max-w-xs">Fondo inicial (S/)
                <input type="text" inputMode="decimal" className="w-full mt-1 rounded-lg px-3 py-2" style={inputStyle} value={openingAmount} onChange={(e) => setOpeningAmount(e.target.value)} />
              </label>
              <button type="submit" disabled={saving || !selectedCaja.isActive} className="px-4 py-2 rounded-lg font-semibold disabled:opacity-50" style={btnStyle}>Abrir turno</button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm"><Clock3 size={17} style={{ color: primary }} /><strong>Turno abierto</strong><span style={{ color: secondary }}>desde {new Date(shift.openedAt).toLocaleString('es-PE')}</span></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  ['Fondo inicial', shift.openingAmount],
                  ['Entradas manuales', shift.manualIncome],
                  ['Salidas manuales', shift.manualExpense],
                  ['Efectivo esperado (manual)', shift.expectedManualCash],
                ].map(([label, amount]) => <div key={label} className="rounded-lg border p-3" style={{ borderColor: line }}>
                  <div className="text-xs" style={{ color: secondary }}>{label}</div>
                  <div className="font-bold text-lg mt-1">{showAmount(amount)}</div>
                </div>)}
              </div>
              <form onSubmit={handleMovement} className="rounded-lg border p-4 space-y-3" style={{ borderColor: line }}>
                <strong>Registrar movimiento manual</strong>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <label className="text-sm">Movimiento
                    <select value={movementType} onChange={(e) => setMovementType(e.target.value as 'IN' | 'OUT')} className="w-full mt-1 px-3 py-2 rounded-lg" style={inputStyle}>
                      <option value="IN">Ingreso de efectivo</option><option value="OUT">Retiro de efectivo</option>
                    </select>
                  </label>
                  <label className="text-sm">Monto (S/)
                    <input type="text" inputMode="decimal" value={movementAmount} onChange={(e) => setMovementAmount(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg" style={inputStyle} placeholder="0.00" />
                  </label>
                  <label className="text-sm">Motivo
                    <input value={movementConcept} onChange={(e) => setMovementConcept(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg" style={inputStyle} placeholder="Motivo del movimiento" maxLength={255} />
                  </label>
                </div>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold disabled:opacity-50" style={btnStyle}>
                  {movementType === 'IN' ? <ArrowDownCircle size={16} /> : <ArrowUpCircle size={16} />} Registrar movimiento
                </button>
              </form>
              {shift.movements.length > 0 && <div className="rounded-lg border p-4" style={{ borderColor: line }}>
                <strong>Movimientos del turno</strong>
                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                  {shift.movements.map((m) => <div key={m.id} className="flex items-start justify-between gap-4 border-b py-2 text-sm" style={{ borderColor: line }}>
                    <span><strong>{m.concept}</strong><span className="block text-xs mt-1" style={{ color: secondary }}>{new Date(m.createdAt).toLocaleString('es-PE')}</span></span>
                    <span style={{ color: m.type === 'IN' ? theme.palette.success.main : theme.palette.warning.main }}>{m.type === 'IN' ? '+' : '-'}{showAmount(m.amount)}</span>
                  </div>)}
                </div>
              </div>}
              <form onSubmit={handleClose} className="rounded-lg border p-4 space-y-3" style={{ borderColor: line }}>
                <strong>Cerrar turno (arqueo solo manual)</strong>
                <label className="block text-sm max-w-xs">Efectivo contado físicamente (S/)
                  <input className="w-full mt-1 px-3 py-2 rounded-lg" style={inputStyle} inputMode="decimal" type="text" value={countedAmount} onChange={(e) => setCountedAmount(e.target.value)} placeholder="0.00" />
                </label>
                <label className="text-sm flex items-start gap-2 cursor-pointer">
                  <input type="checkbox" className="mt-1" checked={closeConfirmation} onChange={(e) => setCloseConfirmation(e.target.checked)} />
                  <span>Entiendo que todavía no se incluyen ventas automáticas y este cierre solo refleja el fondo y movimientos manuales.</span>
                </label>
                <button type="submit" disabled={saving || !closeConfirmation} className="rounded-lg border px-4 py-2 font-semibold disabled:opacity-50" style={{ borderColor: line }}>Cerrar turno manual</button>
              </form>
            </div>
          )}
          {!!history.length && <details className="rounded-lg border p-3" style={{ borderColor: line }}>
            <summary className="cursor-pointer font-semibold">Historial reciente ({history.length})</summary>
            <div className="space-y-2 mt-3">
              {history.map((item) => <div key={item.id} className="border-b py-2 text-sm" style={{ borderColor: line }}>
                <div className="flex justify-between gap-3"><strong>{item.status === 'OPEN' ? 'Abierto' : 'Cerrado'}</strong><span>{new Date(item.openedAt).toLocaleString('es-PE')}</span></div>
                <p style={{ color: secondary }}>Esperado (manual): {showAmount(item.expectedManualCash)} · Contado: {item.countedAmount === null ? 'Pendiente' : showAmount(item.countedAmount)}{item.differenceAmount === null ? '' : ` · Diferencia: ${showAmount(item.differenceAmount)}`}</p>
              </div>)}
            </div>
          </details>}
        </div>
      )}
    </section>
  );
}
