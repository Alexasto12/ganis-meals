import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { getOrCreateSettings, userSettings } from "@/lib/store";
import { isValidTimezone } from "@/lib/dates";

const putSchema = z.object({
  dailyTargets: z.object({
    kcal: z.number().min(800).max(8000),
    protein_g: z.number().min(20).max(500),
    carbs_g: z.number().min(0).max(1000),
    fat_g: z.number().min(10).max(400),
  }),
  timezone: z.string().refine(isValidTimezone, "Zona horaria no válida"),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const settings = await getOrCreateSettings(session.user.id);
  return NextResponse.json({
    dailyTargets: settings.dailyTargets,
    timezone: settings.timezone,
  });
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let data: z.infer<typeof putSchema>;
  try {
    data = putSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Datos no válidos" }, { status: 400 });
  }

  await getOrCreateSettings(session.user.id);
  await userSettings().updateOne(
    { userId: session.user.id },
    {
      $set: {
        dailyTargets: {
          kcal: Math.round(data.dailyTargets.kcal),
          protein_g: Math.round(data.dailyTargets.protein_g),
          carbs_g: Math.round(data.dailyTargets.carbs_g),
          fat_g: Math.round(data.dailyTargets.fat_g),
        },
        timezone: data.timezone,
      },
    },
  );

  return NextResponse.json({ ok: true });
}
