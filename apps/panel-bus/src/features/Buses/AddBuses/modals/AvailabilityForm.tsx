import { Close } from "@mui/icons-material";
import { useTheme } from "@mui/material";
import type { CSSProperties } from "react";
import { useTerminals } from "../../../Terminales/hook/useTerminal";
import { useBuses } from "../../hook/useBuses";
import type { BusAvailability, CreateAvailable } from "../interfaces/Available.interface";
import { calculateAvailabilitySchedule } from "../utils/availabilitySchedule";
import { routePlaces, terminalLocationLabel, terminalMatchesPlace, terminalPlaces } from "../utils/routeTerminalLocation";

interface Props {
  open: boolean;
  mode: "create" | "edit";
  form: CreateAvailable;
  editing?: BusAvailability | null;
  onChange: (field: keyof CreateAvailable, value: string) => void;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
}

export default function AvailabilityForm({
  open, mode, form, editing, onChange, onClose, onSave, isSaving,
}: Props) {
  const theme = useTheme();
  const { data: terminals } = useTerminals(1, 10000);
  const { data: buses } = useBuses(1, 1000);
  if (!open) return null;

  const schedule = calculateAvailabilitySchedule(form.startDate, form.endDate);
  const selectedBus = buses?.data.find((item) => item.id === form.busId);
  const routeName = mode === "edit"
    ? (editing?.ruta?.name || selectedBus?.route?.name || "Ruta actual")
    : (selectedBus?.route?.name || "Selecciona un bus para ver su ruta");
  const places = routePlaces(mode === "edit" ? (editing?.ruta ?? selectedBus?.route) : selectedBus?.route);
  const departureTerminals = places && terminals
    ? terminals.data.filter((terminal) => terminalMatchesPlace(terminal, places.origin)) : [];
  const arrivalTerminals = places && terminals
    ? terminals.data.filter((terminal) => terminalMatchesPlace(terminal, places.destination)) : [];
  const departureValid = departureTerminals.some((terminal) => terminal.id === form.departureTerminalId);
  const arrivalValid = arrivalTerminals.some((terminal) => terminal.id === form.arrivalTerminalId);
  const terminalLocationsMissing = terminals?.data.some((terminal) => terminalPlaces(terminal).length === 0) ?? false;
  const isValid = !!(
    form.busId &&
    (mode === "edit" || form.routeId) &&
    departureValid &&
    arrivalValid &&
    form.departureTerminalId !== form.arrivalTerminalId &&
    schedule.valid &&
    Number.isFinite(Number(form.price)) &&
    Number(form.price) > 0
  );

  const field: CSSProperties = {
    minWidth: 0,
    width: "100%",
    height: 42,
    padding: "0 12px",
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 8,
    color: theme.palette.text.primary,
    outlineColor: theme.palette.primary.main,
    colorScheme: theme.palette.mode,
    fontSize: 14,
    boxSizing: "border-box",
  };
  const label: CSSProperties = {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: theme.palette.text.secondary,
    marginBottom: 7,
  };
  const sectionTitle: CSSProperties = {
    color: theme.palette.text.primary,
    fontSize: 14,
    fontWeight: 700,
    margin: "0 0 14px",
  };
  const section: CSSProperties = {
    paddingTop: 18,
    marginTop: 18,
    borderTop: `1px solid ${theme.palette.divider}`,
  };

  return (
    <div
      role="presentation"
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        backgroundColor: "rgba(0,0,0,.55)", display: "flex",
        alignItems: "center", justifyContent: "center", padding: 16,
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="availability-dialog-title"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          width: "100%", maxWidth: 680, maxHeight: "calc(100dvh - 32px)",
          borderRadius: 14, display: "flex", flexDirection: "column",
          boxShadow: theme.shadows[10], overflow: "hidden",
        }}
      >
        <header style={{
          padding: "18px 22px", display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: 14,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}>
          <div>
            <h2 id="availability-dialog-title" style={{ fontSize: 19, fontWeight: 700, margin: 0 }}>
              {mode === "edit" ? "Editar disponibilidad" : "Nueva disponibilidad"}
            </h2>
            <p style={{ margin: "5px 0 0", fontSize: 12, color: theme.palette.text.secondary }}>
              {mode === "edit" ? "Actualiza los datos de esta salida" : "Programa la salida de un bus y su hora estimada de llegada"}
            </p>
          </div>
          <button
            type="button" onClick={onClose} disabled={isSaving}
            aria-label="Cerrar formulario"
            style={{ border: 0, borderRadius: 8, color: theme.palette.text.secondary,
              background: "transparent", cursor: "pointer", padding: 6 }}
          >
            <Close fontSize="small" />
          </button>
        </header>

        <div style={{ padding: "18px 22px 24px", overflowY: "auto", minHeight: 0 }}>
          {!terminals || !buses ? (
            <p style={{ color: theme.palette.text.secondary }}>Cargando buses y terminales...</p>
          ) : (
            <>
              <h3 style={sectionTitle}>1. Vehículo y ruta</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label style={label} htmlFor="availability-bus">Bus</label>
                  <select
                    id="availability-bus" value={form.busId} style={field}
                    onChange={(event) => {
                      const busId = event.target.value;
                      const bus = buses.data.find((item) => item.id === busId);
                      onChange("busId", busId);
                      // Changing the route invalidates previously selected terminals.
                      onChange("departureTerminalId", "");
                      onChange("arrivalTerminalId", "");
                      // La ruta del nuevo registro siempre depende del bus elegido.
                      if (mode === "create") onChange("routeId", bus?.route?.id || "");
                    }}
                  >
                    <option value="">Seleccionar bus</option>
                    {buses.data.map((bus) => (
                      <option key={bus.id} value={bus.id}>{bus.name} - {bus.plate}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={label}>Ruta asignada</label>
                  <div style={{ ...field, display: "flex", alignItems: "center",
                    backgroundColor: theme.palette.action.disabledBackground,
                    color: selectedBus?.route || editing?.ruta
                      ? theme.palette.text.primary : theme.palette.text.secondary }}>
                    <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                      {routeName}
                    </span>
                  </div>
                </div>
              </div>

              <div style={section}>
                <h3 style={sectionTitle}>2. Terminales de la ruta</h3>
                {places ? (
                  <p style={{ margin: "0 0 12px", fontSize: 13, color: theme.palette.text.secondary }}>
                    Origen: <strong style={{ color: theme.palette.text.primary }}>{places.origin}</strong>
                    {"  →  "}
                    Destino: <strong style={{ color: theme.palette.text.primary }}>{places.destination}</strong>
                  </p>
                ) : (
                  <p role="alert" style={{ color: theme.palette.error.main, fontSize: 12, margin: "0 0 12px" }}>
                    La ruta no tiene un origen y destino identificables. Comprueba los datos de la ruta asignada al bus.
                  </p>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label style={label} htmlFor="availability-departure-terminal">Terminal de salida {places ? `· ${places.origin}` : ""}</label>
                    <select
                      id="availability-departure-terminal" style={field}
                      value={departureValid ? form.departureTerminalId : ""}
                      disabled={!places || departureTerminals.length === 0}
                      onChange={(event) => onChange("departureTerminalId", event.target.value)}
                    >
                      <option value="">Seleccionar terminal</option>
                      {departureTerminals.map((terminal) => (
                        <option key={terminal.id} value={terminal.id}>
                          {terminal.name} · {terminalLocationLabel(terminal)}
                        </option>
                      ))}
                    </select>
                    {places && departureTerminals.length === 0 && (
                      <p role="alert" style={{ color: theme.palette.error.main, fontSize: 12, margin: "6px 0 0" }}>
                        No hay terminales verificables para {places.origin}.
                      </p>
                    )}
                  </div>
                  <div>
                    <label style={label} htmlFor="availability-arrival-terminal">Terminal de llegada {places ? `· ${places.destination}` : ""}</label>
                    <select
                      id="availability-arrival-terminal" style={field}
                      value={arrivalValid ? form.arrivalTerminalId : ""}
                      disabled={!places || arrivalTerminals.length === 0}
                      onChange={(event) => onChange("arrivalTerminalId", event.target.value)}
                    >
                      <option value="">Seleccionar terminal</option>
                      {arrivalTerminals.map((terminal) => (
                        <option key={terminal.id} value={terminal.id}>
                          {terminal.name} · {terminalLocationLabel(terminal)}
                        </option>
                      ))}
                    </select>
                    {places && arrivalTerminals.length === 0 && (
                      <p role="alert" style={{ color: theme.palette.error.main, fontSize: 12, margin: "6px 0 0" }}>
                        No hay terminales verificables para {places.destination}.
                      </p>
                    )}
                  </div>
                </div>
                {terminalLocationsMissing && (
                  <p role="alert" style={{ color: theme.palette.text.secondary, fontSize: 12, margin: "12px 0 0" }}>
                    Algunas terminales no incluyen provincia, distrito o ciudad en la respuesta del servicio.
                    No se muestran hasta poder verificar su ubicación. Revisa el registro de terminal y los campos devueltos por la API.
                  </p>
                )}
                {(form.departureTerminalId && !departureValid || form.arrivalTerminalId && !arrivalValid) && places && (
                  <p role="alert" style={{ color: theme.palette.error.main, fontSize: 12, margin: "8px 0 0" }}>
                    Una terminal seleccionada no corresponde a la ubicación de la ruta. Selecciona una terminal válida.
                  </p>
                )}
                {form.departureTerminalId && form.departureTerminalId === form.arrivalTerminalId && (
                  <p role="alert" style={{ color: theme.palette.error.main, fontSize: 12, margin: "8px 0 0" }}>
                    Selecciona terminales diferentes para salida y llegada.
                  </p>
                )}
              </div>

              <div style={section}>
                <h3 style={sectionTitle}>3. Fechas y horarios</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label style={label} htmlFor="availability-start">Salida · fecha y hora</label>
                    <input
                      id="availability-start" name="startDate" type="datetime-local"
                      value={form.startDate.slice(0, 16)}
                      onChange={(event) => onChange("startDate", event.target.value)}
                      style={field}
                    />
                  </div>
                  <div>
                    <label style={label} htmlFor="availability-end">Llegada · fecha y hora</label>
                    <input
                      id="availability-end" name="endDate" type="datetime-local"
                      min={form.startDate.slice(0, 16) || undefined}
                      value={form.endDate.slice(0, 16)}
                      onChange={(event) => onChange("endDate", event.target.value)}
                      style={field}
                    />
                  </div>
                </div>
                <div
                  aria-live="polite"
                  style={{
                    backgroundColor: theme.palette.action.hover,
                    border: `1px solid ${theme.palette.divider}`,
                    padding: "12px 14px", borderRadius: 10,
                    marginTop: 14, display: "flex", gap: 10,
                    justifyContent: "space-between", alignItems: "center", flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12, color: theme.palette.text.secondary }}>
                      Duración calculada automáticamente
                    </div>
                    <div style={{ fontSize: 11, color: theme.palette.text.secondary, marginTop: 4 }}>
                      Se guarda en minutos y se actualiza al cambiar las fechas.
                    </div>
                  </div>
                  <strong style={{ color: schedule.valid ? theme.palette.primary.main : theme.palette.text.secondary,
                    fontSize: 17 }}>{schedule.label}</strong>
                </div>
                {!schedule.valid && form.startDate && form.endDate && (
                  <p role="alert" style={{ color: theme.palette.error.main, fontSize: 12, margin: "8px 0 0" }}>
                    {schedule.error}
                  </p>
                )}
              </div>

              <div style={section}>
                <h3 style={sectionTitle}>4. Precio</h3>
                <div style={{ maxWidth: 300 }}>
                  <label style={label} htmlFor="availability-price">Precio por asiento (S/)</label>
                  <input
                    id="availability-price" type="number" min="0.01" step="0.01"
                    value={form.price} onChange={(event) => onChange("price", event.target.value)}
                    style={field}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <footer style={{
          padding: "14px 22px", display: "flex", justifyContent: "flex-end",
          alignItems: "center", gap: 12,
          borderTop: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.default,
        }}>
          <button type="button" onClick={onClose} disabled={isSaving}
            style={{ backgroundColor: "transparent", color: theme.palette.text.primary,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 8, padding: "10px 18px", fontSize: 14, cursor: "pointer" }}>
            Cancelar
          </button>
          <button type="button" onClick={onSave}
            disabled={!isValid || isSaving || !terminals || !buses}
            style={{ backgroundColor: theme.palette.primary.main, color: "#fff", border: 0,
              borderRadius: 8, padding: "10px 20px", fontWeight: 600, fontSize: 14,
              opacity: isValid && !isSaving && terminals && buses ? 1 : 0.5,
              cursor: isValid && !isSaving ? "pointer" : "not-allowed" }}>
            {isSaving ? "Guardando..." : mode === "edit" ? "Actualizar" : "Guardar salida"}
          </button>
        </footer>
      </section>
    </div>
  );
}
