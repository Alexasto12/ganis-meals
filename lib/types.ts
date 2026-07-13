// Tipos compartidos entre servidor y cliente.

export interface DailyTargets {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface DayMacros {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  meals: number;
  exercises: number;
}

export interface QuestView {
  id: string;
  description: string;
  completed: boolean;
}

export interface AchievementView {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface XpBreakdownItem {
  type: string;
  amount: number;
  reason: string;
}

export interface LogEntryView {
  id: string;
  kind: "meal" | "exercise";
  rawText: string;
  createdAt: string;
  day: string; // YYYY-MM-DD en la zona horaria del usuario
  time: string; // HH:mm en la zona horaria del usuario
  // meal
  kcal?: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  // exercise
  type?: string;
  durationMin?: number | null;
  sets?: number | null;
  notes?: string;
  tags: string[];
}

export interface StateResponse {
  user: { name: string; image: string | null };
  xpTotal: number;
  level: number;
  levelProgress: { into: number; span: number; pct: number };
  streakDays: number;
  todayMacros: DayMacros;
  targets: DailyTargets;
  timezone: string;
  quests: QuestView[];
  unlockedAchievements: string[];
  startedAt: string;
  /** Vasos de agua registrados hoy (estilo Yazio). */
  waterCups: number;
  waterGoal: number;
  /** Última comida registrada, para el temporizador de ayuno. */
  lastMealAt: string | null;
}

export interface LogResponse {
  entry: LogEntryView;
  xpGained: number;
  xpBreakdown: XpBreakdownItem[];
  leveledUp: { from: number; to: number } | null;
  newAchievements: AchievementView[];
  questsCompleted: QuestView[];
  state: { xpTotal: number; level: number; streakDays: number };
  todayMacros: DayMacros;
  targets: DailyTargets;
}

export interface TimelineItem {
  date: string; // YYYY-MM-DD
  kind: "start" | "level_up" | "achievement";
  label: string;
}

// Perfil físico usado por la calculadora de macros (fórmula Mifflin-St Jeor).
export interface UserProfile {
  sex: "male" | "female";
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very_active";
  goal: "lose" | "maintain" | "gain" | "strength";
}

export interface SettingsResponse {
  dailyTargets: DailyTargets;
  timezone: string;
  profile?: UserProfile;
}

// Componente social: amigos agregados mediante código compartible.
export interface FriendView {
  id: string;
  name: string;
  image: string | null;
  level: number;
  streakDays: number;
  xpTotal: number;
  /** XP ganada esta semana (lunes a hoy), para el ranking semanal. */
  weeklyXp: number;
}

export interface SocialResponse {
  code: string;
  /** El propio usuario, con las mismas métricas, para incluirlo en el ranking. */
  me: FriendView;
  friends: FriendView[];
}

// Registro de peso corporal (estilo Yazio): una entrada por día.
export interface WeightEntry {
  day: string; // YYYY-MM-DD
  weightKg: number;
}

export interface WeekDayStat {
  day: string; // YYYY-MM-DD
  kcal: number;
  exercises: number;
}

export interface WeekResponse {
  days: WeekDayStat[]; // 7 días, del más antiguo a hoy
  targetKcal: number;
}
