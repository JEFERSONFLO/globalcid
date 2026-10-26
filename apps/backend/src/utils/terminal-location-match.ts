/** Safe normalization for checking company terminal locations against route endpoints. */
type JsonRecord = Record<string, unknown>;

const record = (value: unknown): JsonRecord | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as JsonRecord : null;

const nameOf = (value: unknown): string | null => {
  if (typeof value === 'string' && value.trim()) return value.trim();
  const item = record(value);
  if (!item) return null;
  for (const key of ['name', 'nombre', 'description', 'descripcion']) {
    if (typeof item[key] === 'string' && (item[key] as string).trim()) {
      return (item[key] as string).trim();
    }
  }
  return null;
};

const normalize = (value: string): string => value.normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-PE')
  .replace(/\b(provincia|distrito|ciudad)\s+de\s+/g, '')
  .replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();

export const matchesRouteTerminal = (terminal: unknown, routePlace: string): boolean => {
  const entry = record(terminal);
  const wanted = normalize(routePlace);
  if (!entry || !wanted) return false;
  const nested = record(entry.location) ?? record(entry.ubicacion) ?? record(entry.ubigeo);
  const keys = ['province', 'provincia', 'city', 'ciudad', 'district', 'distrito'];
  const alternatives = keys.flatMap((key) => [nameOf(entry[key]), nested ? nameOf(nested[key]) : null]);
  return alternatives.some((candidate) => candidate !== null && normalize(candidate) === wanted);
};
