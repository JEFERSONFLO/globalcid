/**
 * Match a route's origin/destination against a terminal's registered location.
 * Do not infer geographical location from terminal names or street addresses.
 * A department alone is too broad (e.g. Pisco and Ica are in the same department).
 */
export type LocationRecord = Record<string, unknown>;

function asRecord(value: unknown): LocationRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as LocationRecord
    : null;
}

function readableName(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  const record = asRecord(value);
  if (!record) return null;
  for (const key of ["name", "nombre", "description", "descripcion"]) {
    if (typeof record[key] === "string" && (record[key] as string).trim()) {
      return (record[key] as string).trim();
    }
  }
  return null;
}

export function normalizePlace(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-PE").replace(/\b(provincia|distrito|ciudad)\s+de\s+/g, "")
    .replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

function unique(values: (string | null)[]): string[] {
  return [...new Set(values.filter((item): item is string => Boolean(item)))];
}

/** Terminales pueden llegar con nombres de claves en castellano o inglés. */
export function terminalPlaces(value: unknown): string[] {
  const record = asRecord(value);
  if (!record) return [];
  const location = asRecord(record.location) ?? asRecord(record.ubicacion) ?? asRecord(record.ubigeo);
  const keys = ["province", "provincia", "city", "ciudad", "district", "distrito"];
  return unique([
    ...keys.map((key) => readableName(record[key])),
    ...keys.map((key) => location ? readableName(location[key]) : null),
  ]);
}

export function terminalLocationLabel(value: unknown): string {
  const places = terminalPlaces(value);
  return places.length ? places.slice(0, 2).join(" · ") : "Ubicación no informada";
}

/** No adivina a partir de la dirección, nombre de la terminal ni departamento. */
export function terminalMatchesPlace(value: unknown, place: string): boolean {
  const expected = normalizePlace(place);
  return Boolean(expected) && terminalPlaces(value).some((candidate) => normalizePlace(candidate) === expected);
}

/**
 * Route may expose explicit origin/destination or an unambiguous "Lima-Pisco" name.
 * Ambiguous route labels are rejected rather than including all terminals.
 */
export function routePlaces(value: unknown): { origin: string; destination: string } | null {
  const record = asRecord(value);
  if (!record) return null;
  const origin = readableName(record.origin) ?? readableName(record.origen);
  const destination = readableName(record.destination) ?? readableName(record.destino);
  if (origin && destination) return { origin, destination };
  const name = readableName(record.name) ?? readableName(record.nombre);
  if (!name) return null;
  const arrow = name.split(/\s*(?:→|->|—|–)\s*/).map((x) => x.trim());
  if (arrow.length === 2 && arrow[0] && arrow[1]) {
    return { origin: arrow[0], destination: arrow[1] };
  }
  // Legacy names like "Lima-Pisco" are supported only with one dash.
  const dash = name.split(/\s*-\s*/).map((x) => x.trim());
  if (dash.length === 2 && dash[0] && dash[1]) {
    return { origin: dash[0], destination: dash[1] };
  }
  return null;
}
