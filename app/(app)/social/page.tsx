"use client";

import { useState } from "react";
import Image from "next/image";
import useSWR, { useSWRConfig } from "swr";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Share2, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import type { FriendView, SocialResponse } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";
import LevelBadge from "@/components/gamification/level-badge";
import { WelcomeDoodle } from "@/components/illustrations/doodles";

function shareMessage(code: string): string {
  return `¡Únete a mí en Gains&Meals! 💪 Usa mi código ${code} para agregarme como amigo y ver quién mantiene mejor la racha.`;
}

function Avatar({ person, size }: { person: FriendView; size: number }) {
  return person.image ? (
    <Image
      src={person.image}
      alt={person.name}
      width={size}
      height={size}
      className="shrink-0 rounded-full border-2 border-ink"
    />
  ) : (
    <span
      className="grid shrink-0 place-items-center rounded-full border-2 border-ink bg-mango-soft font-display font-semibold text-mango"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {person.name.charAt(0).toUpperCase()}
    </span>
  );
}

const PODIUM = [
  { rank: 1, height: 88, bg: "#fff3d1", medal: "🥇" },
  { rank: 2, height: 64, bg: "#e0e9fb", medal: "🥈" },
  { rank: 3, height: 48, bg: "#ffe3cd", medal: "🥉" },
] as const;

function Podium({ ranking, meId }: { ranking: FriendView[]; meId: string }) {
  // Orden visual clásico: 2º — 1º — 3º.
  const slots = [PODIUM[1], PODIUM[0], PODIUM[2]]
    .map((slot) => ({ slot, person: ranking[slot.rank - 1] }))
    .filter((s) => s.person);

  return (
    <div className="flex items-end justify-center gap-3">
      {slots.map(({ slot, person }) => (
        <motion.div
          key={person.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 * slot.rank, type: "spring", bounce: 0.4 }}
          className="flex w-24 flex-col items-center"
        >
          {slot.rank === 1 && (
            <motion.span
              animate={{ rotate: [-8, 8, -8] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="text-lg leading-none"
            >
              👑
            </motion.span>
          )}
          <Avatar person={person} size={slot.rank === 1 ? 52 : 44} />
          <p className="mt-1 w-full truncate text-center text-xs font-semibold text-ink">
            {person.id === meId ? "Tú" : person.name.split(" ")[0]}
          </p>
          <p className="font-hand text-[11px] font-bold text-ink-soft">
            {person.weeklyXp} XP
          </p>
          <div
            className="wobble-xs mt-1 grid w-full place-items-center border-2 border-ink font-display text-xl font-semibold text-ink"
            style={{ height: slot.height, background: slot.bg }}
          >
            {slot.medal}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function RankRow({
  person,
  position,
  isMe,
  index,
}: {
  person: FriendView;
  position: number;
  isMe: boolean;
  index: number;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4) }}
      className={`wobble-xs flex items-center gap-3 border-2 border-ink p-2.5 ${
        isMe ? "bg-mango-soft" : "bg-card"
      }`}
    >
      <span className="w-6 shrink-0 text-center font-display text-base font-semibold text-ink-soft">
        {position}º
      </span>
      <Avatar person={person} size={36} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          {isMe ? "Tú" : person.name}
        </p>
        <p className="font-hand text-xs font-bold text-ink-soft">
          🔥 {person.streakDays} · {person.weeklyXp} XP esta semana
        </p>
      </div>
      <LevelBadge level={person.level} size={36} />
    </motion.li>
  );
}

function CodeCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("No se pudo copiar. Cópialo a mano.");
    }
  }

  return (
    <div className="wobble-sm border-2 border-ink bg-coral-soft p-3 text-center">
      <p className="text-xs text-ink-soft">Tu código de amigo</p>
      <p className="font-display text-2xl font-semibold tracking-[0.2em] text-ink">
        {code}
      </p>
      <div className="mt-2 flex justify-center gap-2">
        <motion.button
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={copyCode}
          className="wobble-xs flex items-center gap-1.5 border-2 border-ink bg-card px-3 py-1.5 text-xs font-semibold text-ink"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copiado" : "Copiar"}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={() =>
            window.open(
              `https://wa.me/?text=${encodeURIComponent(shareMessage(code))}`,
              "_blank",
              "noopener,noreferrer",
            )
          }
          className="wobble-xs flex items-center gap-1.5 border-2 border-ink bg-leaf px-3 py-1.5 text-xs font-semibold text-white"
        >
          <Share2 size={14} />
          WhatsApp
        </motion.button>
      </div>
    </div>
  );
}

function AddFriend() {
  const { mutate } = useSWRConfig();
  const [code, setCode] = useState("");
  const [adding, setAdding] = useState(false);

  async function addFriend() {
    const trimmed = code.trim().toUpperCase();
    if (trimmed.length < 4 || adding) return;
    setAdding(true);
    try {
      const res = await fetch("/api/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(body?.error ?? "No se pudo agregar. Revisa el código.");
        return;
      }
      toast.success(`¡Ahora sois amigos con ${body?.friend?.name ?? "ese atleta"}! 🤝`);
      setCode("");
      mutate("/api/social");
    } catch {
      toast.error("Sin conexión. Inténtalo de nuevo.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="flex gap-2">
      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Código de un amigo"
        maxLength={8}
        className="wobble-xs min-w-0 flex-1 border-2 border-ink bg-card px-3 py-2 uppercase text-ink outline-none placeholder:normal-case placeholder:text-ink-soft/60 focus:border-mango"
      />
      <motion.button
        whileTap={{ scale: 0.94 }}
        type="button"
        onClick={addFriend}
        disabled={adding || code.trim().length < 4}
        className="wobble-xs flex shrink-0 items-center gap-1.5 border-2 border-ink bg-mango px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
      >
        <UserPlus size={16} />
        {adding ? "Agregando…" : "Agregar"}
      </motion.button>
    </div>
  );
}

export default function SocialPage() {
  const { data, isLoading } = useSWR<SocialResponse>("/api/social");

  if (isLoading || !data) {
    return (
      <div className="space-y-4 pt-6">
        <h1 className="font-display text-2xl font-semibold text-ink">Amigos</h1>
        {[180, 120, 96].map((h, i) => (
          <div key={i} className="card-doodle skeleton" style={{ height: h }} />
        ))}
      </div>
    );
  }

  const ranking = [data.me, ...data.friends].sort(
    (a, b) => b.weeklyXp - a.weeklyXp || b.xpTotal - a.xpTotal,
  );
  const hasFriends = data.friends.length > 0;

  return (
    <div className="space-y-4 pt-6">
      <h1 className="font-display text-2xl font-semibold text-ink">
        <HandMark type="underline" color="#ff5d5d">
          Amigos
        </HandMark>
      </h1>

      {hasFriends ? (
        <section className="card-doodle p-4">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Liga semanal
            </h2>
            <span className="font-hand text-xs font-bold text-ink-soft">
              se reinicia el lunes
            </span>
          </div>
          <Podium ranking={ranking} meId={data.me.id} />
          <ul className="mt-4 space-y-2">
            <AnimatePresence initial={false}>
              {ranking.map((person, i) => (
                <RankRow
                  key={person.id}
                  person={person}
                  position={i + 1}
                  isMe={person.id === data.me.id}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ) : (
        <section className="card-doodle flex flex-col items-center p-6 text-center">
          <WelcomeDoodle className="h-36 w-full" />
          <p className="mt-2 font-hand text-base font-bold text-ink">
            Todavía entrenas en solitario
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
            <Users size={15} className="shrink-0" />
            Comparte tu código y compite en la liga semanal de XP.
          </p>
        </section>
      )}

      <section className="card-doodle space-y-3 p-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          <HandMark type="underline" color="#6bbf59">
            Invita y agrega
          </HandMark>
        </h2>
        <CodeCard code={data.code} />
        <AddFriend />
      </section>
    </div>
  );
}
