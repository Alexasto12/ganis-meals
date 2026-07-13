// Sistema de XP y niveles. Curva simple y recalibrable:
// nivel = floor(sqrt(xpTotal / 50)) + 1  →  L2 a 50 XP, L3 a 200, L4 a 450...
// Si se recalibra, documentar en README y CHANGELOG.

export const XP = {
  LOG: 10, // por cada registro (comida o ejercicio)
  MACRO_DAY: 15, // día completo dentro de ±10% de los macros objetivo
  EXERCISE_LONG: 20, // sesión de ejercicio de más de 20 minutos
  QUEST: 5, // por reto diario completado
  WATER_GOAL: 5, // por llegar al objetivo de vasos de agua del día
  ACHIEVEMENT: 25, // por logro desbloqueado
  STREAK_BONUS_CAP: 10, // tope del bonus diario de racha
} as const;

export function levelForXp(xpTotal: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xpTotal) / 50)) + 1;
}

/** XP total necesaria para alcanzar un nivel. */
export function xpForLevel(level: number): number {
  return 50 * (level - 1) ** 2;
}

/** Bonus de racha: +1 XP por día consecutivo, con tope. */
export function streakBonus(streakDays: number): number {
  return Math.min(Math.max(1, streakDays), XP.STREAK_BONUS_CAP);
}

export function levelProgress(xpTotal: number): {
  level: number;
  into: number;
  span: number;
  pct: number;
} {
  const level = levelForXp(xpTotal);
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const span = next - current;
  const into = xpTotal - current;
  return { level, into, span, pct: Math.min(1, into / span) };
}
