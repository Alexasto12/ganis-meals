// Utilidades de fechas conscientes de zona horaria (sin dependencias).
// Los "días" de la app (rachas, macros diarias, quests) se calculan siempre
// en la zona horaria del usuario, no en UTC.

export const DEFAULT_TIMEZONE = "Europe/Madrid";

export function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Clave de día YYYY-MM-DD para un instante, en la zona dada. */
export function dayKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Hora local (0-23) de un instante en la zona dada. */
export function hourIn(date: Date, timeZone: string): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(date),
  );
}

/** HH:mm local de un instante en la zona dada. */
export function timeIn(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** Suma días a una clave YYYY-MM-DD (aritmética de calendario, sin zonas). */
export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

function zonedUtcEquivalent(ts: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ts));
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
}

/** Instante UTC de la medianoche local de un día en la zona dada. */
export function startOfDayUtc(key: string, timeZone: string): Date {
  const naive = Date.parse(`${key}T00:00:00Z`);
  let ts = naive;
  // Dos pasadas para converger en los bordes de cambio horario (DST).
  for (let i = 0; i < 2; i++) {
    ts += naive - zonedUtcEquivalent(ts, timeZone);
  }
  return new Date(ts);
}

/** Rango UTC [inicio, fin) que cubre un día local completo. */
export function dayRangeUtc(
  key: string,
  timeZone: string,
): { start: Date; end: Date } {
  return {
    start: startOfDayUtc(key, timeZone),
    end: startOfDayUtc(addDays(key, 1), timeZone),
  };
}
