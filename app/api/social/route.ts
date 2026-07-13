import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import {
  ensureFriendCode,
  friends,
  getPublicUsers,
  userState,
} from "@/lib/store";
import { levelForXp } from "@/lib/xp";
import type { FriendView, SocialResponse } from "@/lib/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;

  const [code, friendDocs] = await Promise.all([
    ensureFriendCode(userId),
    friends().find({ userId }).toArray(),
  ]);
  const friendIds = friendDocs.map((f) => f.friendId);

  const [states, publicUsers] = await Promise.all([
    userState()
      .find({ userId: { $in: friendIds } })
      .toArray(),
    getPublicUsers(friendIds),
  ]);
  const statesByUser = new Map(states.map((s) => [s.userId, s]));

  const friendViews: FriendView[] = friendIds
    .map((friendId): FriendView | null => {
      const info = publicUsers.get(friendId);
      const state = statesByUser.get(friendId);
      if (!info || !state) return null;
      return {
        id: friendId,
        name: info.name,
        image: info.image,
        level: levelForXp(state.xpTotal),
        streakDays: state.currentStreakDays,
        xpTotal: state.xpTotal,
      };
    })
    .filter((f): f is FriendView => f !== null)
    .sort((a, b) => b.xpTotal - a.xpTotal);

  const response: SocialResponse = { code, friends: friendViews };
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
  const info = publicUsers.get(friendId);

  if (!already) {
    const now = new Date();
    await friends().insertMany([
      { userId, friendId, createdAt: now },
      { userId: friendId, friendId: userId, createdAt: now },
    ]);
  }

  const friendView: FriendView = {
    id: friendId,
    name: info?.name ?? "Atleta",
    image: info?.image ?? null,
    level: levelForXp(target.xpTotal),
    streakDays: target.currentStreakDays,
    xpTotal: target.xpTotal,
  };

  return NextResponse.json({ ok: true, friend: friendView });
}
