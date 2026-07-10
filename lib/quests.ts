// Daily quests: 3 retos por día, elegidos de forma determinista a partir de
// (userId, fecha) para que no cambien al recargar. Se evalúan en servidor
// tras cada registro.

export interface QuestCtx {
  mealsToday: number;
  exercisesToday: number;
  logsToday: number;
  macroHit: boolean;
  breakfastBefore11: boolean;
  proteinReached: boolean;
}

export interface QuestDef {
  id: string;
  description: string;
  check: (ctx: QuestCtx) => boolean;
}

export const QUEST_POOL: QuestDef[] = [
  {
    id: "meals_3",
    description: "Registra 3 comidas hoy",
    check: (c) => c.mealsToday >= 3,
  },
  {
    id: "workout_1",
    description: "Registra un entreno hoy",
    check: (c) => c.exercisesToday >= 1,
  },
  {
    id: "macros_today",
    description: "Mantente dentro de tus macros",
    check: (c) => c.macroHit,
  },
  {
    id: "early_breakfast",
    description: "Registra tu desayuno antes de las 11:00",
    check: (c) => c.breakfastBefore11,
  },
  {
    id: "logs_2",
    description: "Haz al menos 2 registros hoy",
    check: (c) => c.logsToday >= 2,
  },
  {
    id: "protein_target",
    description: "Llega a tu objetivo de proteína",
    check: (c) => c.proteinReached,
  },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Selección determinista de 3 quests para (userId, día). */
export function questsForDay(userId: string, day: string): QuestDef[] {
  const pool = [...QUEST_POOL];
  let seed = hashString(`${userId}:${day}`);
  const picked: QuestDef[] = [];
  while (picked.length < 3 && pool.length > 0) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    picked.push(pool.splice(seed % pool.length, 1)[0]);
  }
  return picked;
}

export function questById(id: string): QuestDef | undefined {
  return QUEST_POOL.find((q) => q.id === id);
}
