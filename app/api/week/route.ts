import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { exerciseLogs, getOrCreateSettings, mealLogs } from "@/lib/store";
import { addDays, dayKey, dayRangeUtc } from "@/lib/dates";
import type { WeekDayStat, WeekResponse } from "@/lib/types";

/** Kcal y entrenos por día de los últimos 7 días locales (para la gráfica semanal). */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  const settings = await getOrCreateSettings(userId);
  const tz = settings.timezone;
  const today = dayKey(new Date(), tz);
  const firstDay = addDays(today, -6);

  const start = dayRangeUtc(firstDay, tz).start;
  const end = dayRangeUtc(today, tz).end;
  const range = { $gte: start, $lt: end };

  const [meals, exercises] = await Promise.all([
    mealLogs()
      .find({ userId, createdAt: range })
      .project<{ createdAt: Date; kcal: number }>({ createdAt: 1, kcal: 1 })
      .toArray(),
    exerciseLogs()
      .find({ userId, createdAt: range })
      .project<{ createdAt: Date }>({ createdAt: 1 })
      .toArray(),
  ]);

  const byDay = new Map<string, WeekDayStat>();
  for (let i = 0; i < 7; i++) {
    const day = addDays(firstDay, i);
    byDay.set(day, { day, kcal: 0, exercises: 0 });
  }
  for (const m of meals) {
    const stat = byDay.get(dayKey(m.createdAt, tz));
    if (stat) stat.kcal += m.kcal || 0;
  }
  for (const e of exercises) {
    const stat = byDay.get(dayKey(e.createdAt, tz));
    if (stat) stat.exercises += 1;
  }

  const response: WeekResponse = {
    days: [...byDay.values()].map((s) => ({ ...s, kcal: Math.round(s.kcal) })),
    targetKcal: settings.dailyTargets.kcal,
  };
  return NextResponse.json(response);
}
