import type { CreateAvailable } from "../interfaces/Available.interface";

/**
 * Las fechas del panel usan datetime-local (sin zona horaria).
 * Para respetar el contrato ya utilizado por GLOBALCID, se codifican
 * como UTC al enviarlas, sin desplazar la hora de pared que eligió el operador.
 * El cálculo de duración se realiza sobre la misma convención.
 */
const toMinuteTimestamp = (value: string): number | null => {
  const local = value.slice(0, 16);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const timestamp = Date.parse(`${local}:00.000Z`);
  if (!Number.isFinite(timestamp)) return null;
  // Evita fechas que JS normaliza silenciosamente (p. ej., 30 de febrero).
  if (new Date(timestamp).toISOString().slice(0, 16) !== local) return null;
  return timestamp;
};

export type AvailabilitySchedule =
  | { valid: true; minutes: number; label: string; departureTime: string; arrivalTime: string }
  | { valid: false; minutes: null; label: string; departureTime: string; arrivalTime: string; error: string };

export function calculateAvailabilitySchedule(startDate: string, endDate: string): AvailabilitySchedule {
  const departureTime = startDate.slice(11, 16);
  const arrivalTime = endDate.slice(11, 16);
  const start = toMinuteTimestamp(startDate);
  const end = toMinuteTimestamp(endDate);
  if (start === null || end === null) {
    return {
      valid: false,
      minutes: null,
      label: "Selecciona las fechas y horas",
      departureTime,
      arrivalTime,
      error: "Indica las fechas y las horas de salida y llegada.",
    };
  }
  const minutes = (end - start) / 60_000;
  if (!Number.isSafeInteger(minutes) || minutes <= 0) {
    return {
      valid: false,
      minutes: null,
      label: "Horario inválido",
      departureTime,
      arrivalTime,
      error: "La llegada debe ser posterior a la salida. Comprueba también la fecha.",
    };
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const label = hours > 0
    ? `${hours} h${rest ? ` ${rest} min` : ""}`
    : `${rest} min`;
  return { valid: true, minutes, label, departureTime, arrivalTime };
}

export function buildAvailabilityPayload(form: CreateAvailable): CreateAvailable | null {
  const schedule = calculateAvailabilitySchedule(form.startDate, form.endDate);
  if (!schedule.valid) return null;
  return {
    ...form,
    startDate: `${form.startDate.slice(0, 16)}:00.000Z`,
    endDate: `${form.endDate.slice(0, 16)}:00.000Z`,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    durationMinutes: String(schedule.minutes),
    price: Number(form.price),
  };
}
