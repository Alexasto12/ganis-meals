import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getOrCreateSettings, getOrCreateUserState, xpEvents } from "@/lib/store";
import { dayKey } from "@/lib/dates";
import type { TimelineItem } from "@/lib/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  const [settings, state, events] = await Promise.all([
    getOrCreateSettings(userId),
    getOrCreateUserState(userId),
    xpEvents()
      .find({ userId, type: { $in: ["level_up", "achievement"] } })
      .sort({ createdAt: 1 })
      .limit(100)
      .toArray(),
  ]);

  const items: TimelineItem[] = [
    {
      date: dayKey(state.createdAt, settings.timezone),
      kind: "start",
      label: "Empieza la aventura",
    },
    ...events.map(
      (e): TimelineItem => ({
        date: e.day ?? dayKey(e.createdAt, settings.timezone),
        kind: e.type === "level_up" ? "level_up" : "achievement",
        label: e.reason,
      }),
    ),
  ];

  return NextResponse.json({ items });
}
