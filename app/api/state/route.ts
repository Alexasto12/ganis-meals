import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  computeDayActivity,
  getOrCreateDailyQuests,
  getOrCreateSettings,
  getOrCreateUserState,
} from "@/lib/store";
import { addDays, dayKey } from "@/lib/dates";
import { levelForXp, levelProgress } from "@/lib/xp";
import type { StateResponse } from "@/lib/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  const [settings, state] = await Promise.all([
    getOrCreateSettings(userId),
    getOrCreateUserState(userId),
  ]);
  const tz = settings.timezone;
  const today = dayKey(new Date(), tz);

  const [activity, questsDoc] = await Promise.all([
    computeDayActivity(userId, today, tz),
    getOrCreateDailyQuests(userId, today),
  ]);

  // La racha "efectiva" se rompe si el último registro es anterior a ayer.
  const streakAlive =
    state.lastLogDate === today || state.lastLogDate === addDays(today, -1);
  const progress = levelProgress(state.xpTotal);

  const response: StateResponse = {
    user: {
      name: session.user.name ?? "atleta",
      image: session.user.image ?? null,
    },
    xpTotal: state.xpTotal,
    level: levelForXp(state.xpTotal),
    levelProgress: { into: progress.into, span: progress.span, pct: progress.pct },
    streakDays: streakAlive ? state.currentStreakDays : 0,
    todayMacros: {
      kcal: activity.kcal,
      protein_g: activity.protein_g,
      carbs_g: activity.carbs_g,
      fat_g: activity.fat_g,
      meals: activity.meals,
      exercises: activity.exercises,
    },
    targets: settings.dailyTargets,
    timezone: tz,
    quests: questsDoc.quests,
    unlockedAchievements: state.unlockedAchievements,
    startedAt: state.createdAt.toISOString(),
  };

  return NextResponse.json(response);
}
