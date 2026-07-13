import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { getOrCreateSettings, weightLogs } from "@/lib/store";
import { dayKey } from "@/lib/dates";
import type { WeightEntry } from "@/lib/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const docs = await weightLogs()
    .find({ userId: session.user.id })
    .sort({ day: -1 })
    .limit(60)
    .toArray();

  const items: WeightEntry[] = docs
    .map((d) => ({ day: d.day, weightKg: d.weightKg }))
    .reverse(); // del más antiguo al más reciente, listo para graficar

  return NextResponse.json({ items });
}

const bodySchema = z.object({
  weightKg: z.number().min(20).max(400),
});

/** Registra el peso de hoy (una entrada por día: la nueva pisa a la anterior). */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  let weightKg: number;
  try {
    weightKg = bodySchema.parse(await req.json()).weightKg;
  } catch {
    return NextResponse.json({ error: "Peso no válido" }, { status: 400 });
  }

  const settings = await getOrCreateSettings(userId);
  const today = dayKey(new Date(), settings.timezone);

  await weightLogs().updateOne(
    { userId, day: today },
    { $set: { weightKg, createdAt: new Date() } },
    { upsert: true },
  );

  return NextResponse.json({ ok: true, day: today, weightKg });
}
