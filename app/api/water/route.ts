import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import {
  WATER_GOAL_CUPS,
  getOrCreateSettings,
  getOrCreateUserState,
  userState,
  waterDays,
  xpEvents,
} from "@/lib/store";
import { dayKey } from "@/lib/dates";
import { XP, levelForXp } from "@/lib/xp";

const bodySchema = z.object({
  cups: z.number().int().min(0).max(20),
});

/** Fija los vasos de agua de hoy. Premia con XP la primera vez que se llega
 * al objetivo diario. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  let cups: number;
  try {
    cups = bodySchema.parse(await req.json()).cups;
  } catch {
    return NextResponse.json({ error: "Cantidad no válida" }, { status: 400 });
  }

  const settings = await getOrCreateSettings(userId);
  const today = dayKey(new Date(), settings.timezone);

  await waterDays().updateOne(
    { userId, day: today },
    { $set: { cups } },
    { upsert: true },
  );

  let xpAwarded = 0;
  if (cups >= WATER_GOAL_CUPS) {
    const already = await xpEvents().findOne({
      userId,
      type: "water_goal",
      day: today,
    });
    if (!already) {
      const state = await getOrCreateUserState(userId);
      const xpTotal = state.xpTotal + XP.WATER_GOAL;
      await Promise.all([
        xpEvents().insertOne({
          userId,
          createdAt: new Date(),
          day: today,
          type: "water_goal",
          xpAmount: XP.WATER_GOAL,
          reason: "Objetivo de agua del día",
        }),
        userState().updateOne(
          { userId },
          { $set: { xpTotal, currentLevel: levelForXp(xpTotal) } },
        ),
      ]);
      xpAwarded = XP.WATER_GOAL;
    }
  }

  return NextResponse.json({ cups, xpAwarded });
}
