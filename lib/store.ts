import "server-only";
import { ObjectId, type Collection, type Document } from "mongodb";
import { db } from "@/lib/mongodb";
import { DEFAULT_TIMEZONE, dayRangeUtc, hourIn } from "@/lib/dates";
import type { DailyTargets, DayMacros, UserProfile } from "@/lib/types";
import { questsForDay } from "@/lib/quests";

// Acceso a colecciones y documentos base. TODA query filtra por userId de la
// sesión server-side — nunca se acepta un userId del cliente.

export interface MealLogDoc extends Document {
  userId: string;
  createdAt: Date;
  rawText: string;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  kcal: number;
  tags: string[];
}

export interface ExerciseLogDoc extends Document {
  userId: string;
  createdAt: Date;
  rawText: string;
  type: string;
  durationMin: number | null;
  sets: number | null;
  notes: string;
  tags: string[];
}

export interface UserSettingsDoc extends Document {
  userId: string;
  dailyTargets: DailyTargets;
  timezone: string;
  profile?: UserProfile;
}

export interface XpEventDoc extends Document {
  userId: string;
  createdAt: Date;
  day: string; // YYYY-MM-DD local del usuario (para límites "una vez al día")
  type: string;
  xpAmount: number;
  reason: string;
}

export interface UserStateDoc extends Document {
  userId: string;
  xpTotal: number;
  currentLevel: number;
  currentStreakDays: number;
  lastLogDate: string | null; // YYYY-MM-DD local
  unlockedAchievements: string[];
  createdAt: Date;
  friendCode?: string; // código corto para el componente social
}

/** Relación de amistad dirigida (se crean dos documentos, uno por sentido). */
export interface FriendDoc extends Document {
  userId: string;
  friendId: string;
  createdAt: Date;
}

export interface DailyQuestsDoc extends Document {
  userId: string;
  date: string; // YYYY-MM-DD local
  quests: { id: string; description: string; completed: boolean }[];
}

/** Vasos de agua de un día local (estilo Yazio): un documento por usuario y día. */
export interface WaterDayDoc extends Document {
  userId: string;
  day: string; // YYYY-MM-DD local
  cups: number;
}

/** Peso corporal: una entrada por usuario y día (la última pisa a la anterior). */
export interface WeightLogDoc extends Document {
  userId: string;
  day: string; // YYYY-MM-DD local
  weightKg: number;
  createdAt: Date;
}

export const WATER_GOAL_CUPS = 8;

export const DEFAULT_TARGETS: DailyTargets = {
  kcal: 2200,
  protein_g: 140,
  carbs_g: 220,
  fat_g: 70,
};

export const mealLogs = (): Collection<MealLogDoc> => db().collection("meal_logs");
export const exerciseLogs = (): Collection<ExerciseLogDoc> =>
  db().collection("exercise_logs");
export const userSettings = (): Collection<UserSettingsDoc> =>
  db().collection("user_settings");
export const xpEvents = (): Collection<XpEventDoc> => db().collection("xp_events");
export const userState = (): Collection<UserStateDoc> => db().collection("user_state");
export const dailyQuests = (): Collection<DailyQuestsDoc> =>
  db().collection("daily_quests");
export const friends = (): Collection<FriendDoc> => db().collection("friends");
export const waterDays = (): Collection<WaterDayDoc> => db().collection("water_days");
export const weightLogs = (): Collection<WeightLogDoc> =>
  db().collection("weight_logs");
// Colección de Auth.js (adapter de MongoDB): solo lectura de campos públicos.
export const authUsers = (): Collection<Document> => db().collection("users");

export async function getOrCreateSettings(userId: string): Promise<UserSettingsDoc> {
  const existing = await userSettings().findOne({ userId });
  if (existing) return existing;
  const doc: UserSettingsDoc = {
    userId,
    dailyTargets: { ...DEFAULT_TARGETS },
    timezone: DEFAULT_TIMEZONE,
  };
  await userSettings().insertOne(doc);
  return doc;
}

export async function getOrCreateDailyQuests(
  userId: string,
  day: string,
): Promise<DailyQuestsDoc> {
  const existing = await dailyQuests().findOne({ userId, date: day });
  if (existing) return existing;
  const doc: DailyQuestsDoc = {
    userId,
    date: day,
    quests: questsForDay(userId, day).map((q) => ({
      id: q.id,
      description: q.description,
      completed: false,
    })),
  };
  await dailyQuests().insertOne(doc);
  return doc;
}

export interface DayActivity extends DayMacros {
  firstMealHour: number | null;
}

/** Totales de macros y actividad de un día local del usuario. */
export async function computeDayActivity(
  userId: string,
  day: string,
  timezone: string,
): Promise<DayActivity> {
  const { start, end } = dayRangeUtc(day, timezone);
  const range = { $gte: start, $lt: end };

  const [meals, exerciseCount] = await Promise.all([
    mealLogs().find({ userId, createdAt: range }).toArray(),
    exerciseLogs().countDocuments({ userId, createdAt: range }),
  ]);

  const totals = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + (m.kcal || 0),
      protein_g: acc.protein_g + (m.protein_g || 0),
      carbs_g: acc.carbs_g + (m.carbs_g || 0),
      fat_g: acc.fat_g + (m.fat_g || 0),
    }),
    { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );

  const firstMealHour = meals.length
    ? Math.min(...meals.map((m) => hourIn(m.createdAt, timezone)))
    : null;

  return {
    ...totals,
    kcal: Math.round(totals.kcal),
    protein_g: Math.round(totals.protein_g),
    carbs_g: Math.round(totals.carbs_g),
    fat_g: Math.round(totals.fat_g),
    meals: meals.length,
    exercises: exerciseCount,
    firstMealHour,
  };
}

/** ¿Está el día dentro de ±10% de los cuatro objetivos? */
export function isWithinMacros(totals: DayMacros, targets: DailyTargets): boolean {
  const within = (value: number, target: number) =>
    target > 0 && Math.abs(value - target) <= target * 0.1;
  return (
    within(totals.kcal, targets.kcal) &&
    within(totals.protein_g, targets.protein_g) &&
    within(totals.carbs_g, targets.carbs_g) &&
    within(totals.fat_g, targets.fat_g)
  );
}

export async function getOrCreateUserState(userId: string): Promise<UserStateDoc> {
  const existing = await userState().findOne({ userId });
  if (existing) return existing;
  const doc: UserStateDoc = {
    userId,
    xpTotal: 0,
    currentLevel: 1,
    currentStreakDays: 0,
    lastLogDate: null,
    unlockedAchievements: [],
    createdAt: new Date(),
    friendCode: generateFriendCode(),
  };
  await userState().insertOne(doc);
  return doc;
}

// Sin caracteres ambiguos (0/O, 1/I) para que sea fácil de leer y compartir.
const FRIEND_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateFriendCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += FRIEND_CODE_CHARS[Math.floor(Math.random() * FRIEND_CODE_CHARS.length)];
  }
  return code;
}

/** Devuelve el código de amigo del usuario, generándolo si aún no existe
 * (usuarios creados antes de esta feature no lo tienen). */
export async function ensureFriendCode(userId: string): Promise<string> {
  const state = await getOrCreateUserState(userId);
  if (state.friendCode) return state.friendCode;

  let code = generateFriendCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const clash = await userState().findOne({ friendCode: code });
    if (!clash) break;
    code = generateFriendCode();
  }
  await userState().updateOne({ userId }, { $set: { friendCode: code } });
  return code;
}

export interface PublicUserInfo {
  id: string;
  name: string;
  image: string | null;
}

/** Info pública (nombre/avatar) desde la colección de usuarios de Auth.js. */
export async function getPublicUsers(
  userIds: string[],
): Promise<Map<string, PublicUserInfo>> {
  const map = new Map<string, PublicUserInfo>();
  if (userIds.length === 0) return map;
  const objectIds = userIds
    .map((id) => {
      try {
        return new ObjectId(id);
      } catch {
        return null;
      }
    })
    .filter((id): id is ObjectId => id !== null);
  if (objectIds.length === 0) return map;

  const docs = await authUsers()
    .find({ _id: { $in: objectIds } })
    .toArray();
  for (const doc of docs) {
    map.set(String(doc._id), {
      id: String(doc._id),
      name: (doc.name as string) ?? "Atleta",
      image: (doc.image as string) ?? null,
    });
  }
  return map;
}