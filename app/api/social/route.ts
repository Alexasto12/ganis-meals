import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import {
  ensureFriendCode,
  friends,
  getOrCreateSettings,
  getOrCreateUserState,
  getPublicUsers,
  userState,
  xpEvents,
  type PublicUserInfo,
  type UserStateDoc,
} from "@/lib/store";
import { addDays, dayKey } from "@/lib/dates";
import { levelForXp } from "@/lib/xp";
import type { FriendView, SocialResponse } from "@/lib/types";

/** Lunes de la semana del día dado (clave YYYY-MM-DD). */
function mondayOf(day: string): string {
  const dow = new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 = domingo
  return addDays(day, -((dow + 6) % 7));
}

function toFriendView(
  id: string,
  info: PublicUserInfo | undefined,
  state: Pick<UserStateDoc, "xpTotal" | "currentStreakDays">,
  weeklyXp: number,
): FriendView {
  return {
    id,
    name: info?.name ?? "Atleta",
    image: info?.image ?? null,
    level: levelForXp(state.xpTotal),
    streakDays: state.currentStreakDays,
    xpTotal: state.xpTotal,
    weeklyXp,
  };
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  const [code, friendDocs, settings, myState] = await Promise.all([
    ensureFriendCode(userId),
    friends().find({ userId }).toArray(),
    getOrCreateSettings(userId),
    getOrCreateUserState(userId),
  ]);
  const friendIds = friendDocs.map((f) => f.friendId);
  const allIds = [userId, ...friendIds];
  const weekStart = mondayOf(dayKey(new Date(), settings.timezone));

  const [states, publicUsers, weeklyAgg] = await Promise.all([
    userState()
      .find({ userId: { $in: friendIds } })
      .toArray(),
    getPublicUsers(allIds),
    xpEvents()
      .aggregate<{ _id: string; xp: number }>([
        { $match: { userId: { $in: allIds }, day: { $gte: weekStart } } },
        { $group: { _id: "$userId", xp: { $sum: "$xpAmount" } } },
      ])
      .toArray(),
  ]);
  const statesByUser = new Map(states.map((s) => [s.userId, s]));
  const weeklyByUser = new Map(weeklyAgg.map((w) => [w._id, w.xp]));

  const friendViews = friendIds
    .map((friendId): FriendView | null => {
      const state = statesByUser.get(friendId);
      if (!publicUsers.get(friendId) || !state) return null;
      return toFriendView(
        friendId,
        publicUsers.get(friendId),
        state,
        weeklyByUser.get(friendId) ?? 0,
      );
    })
    .filter((f): f is FriendView => f !== null)
    .sort((a, b) => b.weeklyXp - a.weeklyXp);

  const me = toFriendView(
    userId,
    publicUsers.get(userId) ?? {
      id: userId,
      name: session.user.name ?? "Atleta",
      image: session.user.image ?? null,
    },
    myState,
    weeklyByUser.get(userId) ?? 0,
  );

  const response: SocialResponse = { code, me, friends: friendViews };
  return NextResponse.json(response);
}

const postSchema = z.object({
  code: z.string().trim().min(4).max(8),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  let code: string;
  try {
    code = postSchema.parse(await req.json()).code.toUpperCase();
  } catch {
    return NextResponse.json({ error: "Código no válido" }, { status: 400 });
  }

  const [ownCode, target] = await Promise.all([
    ensureFriendCode(userId),
    userState().findOne({ friendCode: code }),
  ]);

  if (code === ownCode) {
    return NextResponse.json(
      { error: "No puedes agregarte a ti mismo" },
      { status: 400 },
    );
  }
  if (!target) {
    return NextResponse.json({ error: "Código no encontrado" }, { status: 404 });
  }
  const friendId = target.userId;

  const already = await friends().findOne({ userId, friendId });
  const publicUsers = await getPublicUsers([friendId]);

  if (!already) {
    const now = new Date();
    await friends().insertMany([
      { userId, friendId, createdAt: now },
      { userId: friendId, friendId: userId, createdAt: now },
    ]);
  }

  const friendView = toFriendView(friendId, publicUsers.get(friendId), target, 0);
  return NextResponse.json({ ok: true, friend: friendView });
}
