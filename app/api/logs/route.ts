import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { exerciseLogs, getOrCreateSettings, mealLogs } from "@/lib/store";
import { dayKey, timeIn } from "@/lib/dates";
import type { LogEntryView } from "@/lib/types";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  const url = new URL(req.url);
  const limit = Math.min(
    Math.max(Number(url.searchParams.get("limit")) || 40, 1),
    80,
  );
  const beforeParam = url.searchParams.get("before");
  const before = beforeParam ? new Date(beforeParam) : null;
  const createdFilter =
    before && !Number.isNaN(before.getTime()) ? { $lt: before } : undefined;
  const query = createdFilter
    ? { userId, createdAt: createdFilter }
    : { userId };

  const settings = await getOrCreateSettings(userId);
  const tz = settings.timezone;

  const [meals, exercises] = await Promise.all([
    mealLogs().find(query).sort({ createdAt: -1 }).limit(limit).toArray(),
    exerciseLogs().find(query).sort({ createdAt: -1 }).limit(limit).toArray(),
  ]);

  const items: LogEntryView[] = [
    ...meals.map(
      (m): LogEntryView => ({
        id: m._id.toHexString(),
        kind: "meal",
        rawText: m.rawText,
        createdAt: m.createdAt.toISOString(),
        day: dayKey(m.createdAt, tz),
        time: timeIn(m.createdAt, tz),
        kcal: m.kcal,
        protein_g: m.protein_g,
        carbs_g: m.carbs_g,
        fat_g: m.fat_g,
        tags: m.tags ?? [],
      }),
    ),
    ...exercises.map(
      (e): LogEntryView => ({
        id: e._id.toHexString(),
        kind: "exercise",
        rawText: e.rawText,
        createdAt: e.createdAt.toISOString(),
        day: dayKey(e.createdAt, tz),
        time: timeIn(e.createdAt, tz),
        type: e.type,
        durationMin: e.durationMin,
        sets: e.sets,
        notes: e.notes,
        tags: e.tags ?? [],
      }),
    ),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);

  const nextCursor =
    items.length === limit ? items[items.length - 1].createdAt : null;

  return NextResponse.json({ items, nextCursor });
}
