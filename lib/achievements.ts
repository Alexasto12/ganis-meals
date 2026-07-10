// Catálogo estático de logros. Vive en código, no en Mongo: solo los ids
// desbloqueados se guardan en user_state.unlockedAchievements.
// `icon` es el nombre de un icono de lucide-react que el cliente mapea.

export interface AchievementCtx {
  mealCount: number;
  exerciseCount: number;
  totalLogs: number;
  streakDays: number;
  macroDays: number;
  level: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  check: (ctx: AchievementCtx) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_meal",
    name: "Primer bocado",
    description: "Registra tu primera comida",
    icon: "utensils",
    color: "mango",
    check: (c) => c.mealCount >= 1,
  },
  {
    id: "first_workout",
    name: "A sudar",
    description: "Registra tu primer entreno",
    icon: "dumbbell",
    color: "coral",
    check: (c) => c.exerciseCount >= 1,
  },
  {
    id: "logs_25",
    name: "Cuaderno en marcha",
    description: "Acumula 25 registros en total",
    icon: "notebook-pen",
    color: "berry",
    check: (c) => c.totalLogs >= 25,
  },
  {
    id: "workouts_10",
    name: "Fuerza de voluntad",
    description: "Registra 10 entrenos",
    icon: "medal",
    color: "coral",
    check: (c) => c.exerciseCount >= 10,
  },
  {
    id: "streak_3",
    name: "Cogiendo ritmo",
    description: "Racha de 3 días seguidos",
    icon: "flame",
    color: "sun",
    check: (c) => c.streakDays >= 3,
  },
  {
    id: "streak_7",
    name: "Primera semana completa",
    description: "Racha de 7 días seguidos",
    icon: "calendar-check",
    color: "mango",
    check: (c) => c.streakDays >= 7,
  },
  {
    id: "streak_14",
    name: "Imparable",
    description: "Racha de 14 días seguidos",
    icon: "zap",
    color: "coral",
    check: (c) => c.streakDays >= 14,
  },
  {
    id: "streak_30",
    name: "Modo leyenda",
    description: "Racha de 30 días seguidos",
    icon: "crown",
    color: "berry",
    check: (c) => c.streakDays >= 30,
  },
  {
    id: "macro_1",
    name: "Clavado",
    description: "Un día completo dentro de tus macros",
    icon: "target",
    color: "leaf",
    check: (c) => c.macroDays >= 1,
  },
  {
    id: "macro_5",
    name: "Francotirador",
    description: "5 días dentro de tus macros",
    icon: "crosshair",
    color: "leaf",
    check: (c) => c.macroDays >= 5,
  },
  {
    id: "level_5",
    name: "Nivel 5",
    description: "Alcanza el nivel 5",
    icon: "star",
    color: "sun",
    check: (c) => c.level >= 5,
  },
  {
    id: "level_10",
    name: "Doble dígito",
    description: "Alcanza el nivel 10",
    icon: "sparkles",
    color: "mango",
    check: (c) => c.level >= 10,
  },
];

export function achievementById(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
