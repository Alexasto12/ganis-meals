import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { parseNaturalLog } from "@/lib/llm";
import {
  computeDayActivity,
  dailyQuests,
  exerciseLogs,
  getOrCreateDailyQuests,
  getOrCreateSettings,
  getOrCreateUserState,
  isWithinMacros,
  mealLogs,
  userState,
  xpEvents,
  type XpEventDoc,
} from "@/lib/store";
import { addDays, dayKey, timeIn } from "@/lib/dates";
import { XP, levelForXp, streakBonus } from "@/lib/xp";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { questById, type QuestCtx } from "@/lib/quests";
import type {
  AchievementView,
  LogResponse,
  QuestView,
  XpBreakdownItem,
} from "@/lib/types";

const bodySchema = z.object({
  text: z.string().trim().min(2).max(500),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  let text: string;
  try {
    const body = bodySchema.parse(await req.json());
    text = body.text;
  } catch {
    return NextResponse.json(
      { error: "Escribe entre 2 y 500 caracteres" },
      { status: 400 },
    );
  }

  let parsed;
  try {
    parsed = await parseNaturalLog(text);
  } catch {
    // No loggeamos el contenido del registro del usuario.
    return NextResponse.json(
      { error: "No he podido entender el registro. Prueba a describirlo de otra forma." },
      { status: 422 },
    );
  }

  const [settings, state] = await Promise.all([
    getOrCreateSettings(userId),
    getOrCreateUserState(userId),
  ]);
  const tz = settings.timezone;
  const now = new Date();
  const today = dayKey(now, tz);

  // 1. Guardar el registro.
  let entryId: string;
  if (parsed.type === "meal") {
    const result = await mealLogs().insertOne({
      userId,
      createdAt: now,
      rawText: text,
      protein_g: parsed.protein_g,
      carbs_g: parsed.carbs_g,
      fat_g: parsed.fat_g,
      kcal: parsed.kcal,
      tags: parsed.tags,
    });
    entryId = result.insertedId.toHexString();
  } else {
    const result = await exerciseLogs().insertOne({
      userId,
      createdAt: now,
      rawText: text,
      type: parsed.exerciseType,
      durationMin: parsed.durationMin,
      sets: parsed.sets,
      notes: parsed.notes,
      tags: parsed.tags,
    });
    entryId = result.insertedId.toHexString();
  }

  const breakdown: XpBreakdownItem[] = [];
  breakdown.push({
    type: parsed.type === "meal" ? "log_meal" : "log_exercise",
    amount: XP.LOG,
    reason: parsed.type === "meal" ? "Comida registrada" : "Entreno registrado",
  });

  if (
    parsed.type === "exercise" &&
    parsed.durationMin !== null &&
    parsed.durationMin > 20
  ) {
    breakdown.push({
      type: "exercise_bonus",
      amount: XP.EXERCISE_LONG,
      reason: "Entreno de más de 20 minutos",
    });
  }

  // 2. Racha: solo cambia en el primer registro de cada día local.
  let streak = state.currentStreakDays;
  if (state.lastLogDate !== today) {
    streak = state.lastLogDate === addDays(today, -1) ? streak + 1 : 1;
    breakdown.push({
      type: "streak_bonus",
      amount: streakBonus(streak),
      reason: streak === 1 ? "¡De vuelta al cuaderno!" : `Racha de ${streak} días`,
    });
  }

  // 3. Macros del día (tras guardar) y bonus si el día queda clavado.
  const activity = await computeDayActivity(userId, today, tz);
  const macroHit = isWithinMacros(activity, settings.dailyTargets);
  const macroAlreadyAwarded =
    (await xpEvents().findOne({ userId, type: "macro_bonus", day: today })) !== null;
  const macroAwardedNow = parsed.type === "meal" && macroHit && !macroAlreadyAwarded;
  if (macroAwardedNow) {
    breakdown.push({
      type: "macro_bonus",
      amount: XP.MACRO_DAY,
      reason: "Día dentro de tus macros (±10%)",
    });
  }

  // 4. Retos del día.
  const questsDoc = await getOrCreateDailyQuests(userId, today);
  const questCtx: QuestCtx = {
    mealsToday: activity.meals,
    exercisesToday: activity.exercises,
    logsToday: activity.meals + activity.exercises,
    macroHit,
    breakfastBefore11: activity.firstMealHour !== null && activity.firstMealHour < 11,
    proteinReached: activity.protein_g >= settings.dailyTargets.protein_g,
  };
  const questsCompleted: QuestView[] = [];
  for (const quest of questsDoc.quests) {
    if (quest.completed) continue;
    const def = questById(quest.id);
    if (def?.check(questCtx)) {
      quest.completed = true;
      questsCompleted.push({ ...quest });
      breakdown.push({
        type: "quest",
        amount: XP.QUEST,
        reason: `Reto: ${quest.description}`,
      });
    }
  }
  if (questsCompleted.length > 0) {
    await dailyQuests().updateOne(
      { userId, date: today },
      { $set: { quests: questsDoc.quests } },
    );
  }

  // 5. Logros. Se evalúan en bucle porque la XP de un logro puede subir el
  //    nivel y desbloquear a su vez un logro de nivel.
  const [mealCount, exerciseCount, macroDaysPrev] = await Promise.all([
    mealLogs().countDocuments({ userId }),
    exerciseLogs().countDocuments({ userId }),
    xpEvents().countDocuments({ userId, type: "macro_bonus" }),
  ]);
  const macroDays = macroDaysPrev + (macroAwardedNow ? 1 : 0);

  const unlocked = new Set(state.unlockedAchievements);
  const newAchievements: AchievementView[] = [];
  let xpGained = breakdown.reduce((sum, item) => sum + item.amount, 0);

  for (let pass = 0; pass < 3; pass++) {
    const level = levelForXp(state.xpTotal + xpGained);
    const ctx = {
      mealCount,
      exerciseCount,
      totalLogs: mealCount + exerciseCount,
      streakDays: streak,
      macroDays,
      level,
    };
    const found = ACHIEVEMENTS.filter((a) => !unlocked.has(a.id) && a.check(ctx));
    if (found.length === 0) break;
    for (const a of found) {
      unlocked.add(a.id);
      newAchievements.push({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
        color: a.color,
      });
      breakdown.push({
        type: "achievement",
        amount: XP.ACHIEVEMENT,
        reason: `Logro: ${a.name}`,
      });
      xpGained += XP.ACHIEVEMENT;
    }
  }

  // 6. Persistir XP y estado.
  const xpTotal = state.xpTotal + xpGained;
  const newLevel = levelForXp(xpTotal);
  const leveledUp =
    newLevel > state.currentLevel
      ? { from: state.currentLevel, to: newLevel }
      : null;

  const events: XpEventDoc[] = breakdown.map((item) => ({
    userId,
    createdAt: now,
    day: today,
    type: item.type,
    xpAmount: item.amount,
    reason: item.reason,
  }));
  if (leveledUp) {
    events.push({
      userId,
      createdAt: now,
      day: today,
      type: "level_up",
      xpAmount: 0,
      reason: `Nivel ${newLevel}`,
    });
  }

  await Promise.all([
    xpEvents().insertMany(events),
    userState().updateOne(
      { userId },
      {
        $set: {
          xpTotal,
          currentLevel: newLevel,
          currentStreakDays: streak,
          lastLogDate: today,
          unlockedAchievements: [...unlocked],
        },
      },
    ),
  ]);

  const response: LogResponse = {
    entry: {
      id: entryId,
      kind: parsed.type,
      rawText: text,
      createdAt: now.toISOString(),
      day: today,
      time: timeIn(now, tz),
      tags: parsed.tags,
      ...(parsed.type === "meal"
        ? {
            kcal: parsed.kcal,
            protein_g: parsed.protein_g,
            carbs_g: parsed.carbs_g,
            fat_g: parsed.fat_g,
          }
        : {
            type: parsed.exerciseType,
            durationMin: parsed.durationMin,
            sets: parsed.sets,
            notes: parsed.notes,
          }),
    },
    xpGained,
    xpBreakdown: breakdown,
    leveledUp,
    newAchievements,
    questsCompleted,
    state: { xpTotal, level: newLevel, streakDays: streak },
    todayMacros: {
      kcal: activity.kcal,
      protein_g: activity.protein_g,
      carbs_g: activity.carbs_g,
      fat_g: activity.fat_g,
      meals: activity.meals,
      exercises: activity.exercises,
    },
    targets: settings.dailyTargets,
  };

  return NextResponse.json(response);
}
