"use client";

import { useState } from "react";
import Image from "next/image";
import useSWR, { useSWRConfig } from "swr";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Share2, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import type { SocialResponse } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";
import LevelBadge from "@/components/gamification/level-badge";

function shareMessage(code: string): string {
  return `¡Únete a mí en Gains&Meals! 💪 Usa mi código ${code} para agregarme como amigo y ver quién mantiene mejor la racha.`;
}

export default function FriendsCard() {
  const { data, isLoading } = useSWR<SocialResponse>("/api/social");
  const { mutate } = useSWRConfig();
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  const [adding, setAdding] = useState(false);

  if (isLoading || !data) {
    return <div className="card-doodle h-64 animate-pulse bg-card/60" />;
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(data!.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("No se pudo copiar. Cópialo a mano.");
    }
  }

  function shareWhatsapp() {
    const url = `https://wa.me/?text=${encodeURIComponent(shareMessage(data!.code))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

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
    <section className="card-doodle p-4">
      <h2 className="mb-3 font-display text-lg font-semibold">
        <HandMark type="underline" color="#ff5d5d">
          Amigos
        </HandMark>
      </h2>

      <div className="wobble-sm border-2 border-ink bg-coral-soft p-3 text-center">
        <p className="text-xs text-ink-soft">Tu código</p>
        <p className="font-display text-2xl font-semibold tracking-[0.2em] text-ink">
          {data.code}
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
            onClick={shareWhatsapp}
            className="wobble-xs flex items-center gap-1.5 border-2 border-ink bg-leaf px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Share2 size={14} />
            WhatsApp
          </motion.button>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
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
          Agregar
        </motion.button>
      </div>

      <ul className="mt-4 space-y-2">
        <AnimatePresence initial={false}>
          {data.friends.map((friend) => (
            <motion.li
              key={friend.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="wobble-xs flex items-center gap-3 border-2 border-ink bg-card p-2.5"
            >
              {friend.image ? (
                <Image
                  src={friend.image}
                  alt={friend.name}
                  width={36}
                  height={36}
                  className="shrink-0 rounded-full border-2 border-ink"
                />
              ) : (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-mango-soft font-display text-sm font-semibold text-mango">
                  {friend.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{friend.name}</p>
                <p className="font-hand text-xs font-bold text-ink-soft">
                  🔥 {friend.streakDays} · {friend.xpTotal} XP
                </p>
              </div>
              <LevelBadge level={friend.level} size={36} />
            </motion.li>
          ))}
        </AnimatePresence>
        {data.friends.length === 0 && (
          <li className="flex items-center gap-2 py-2 text-xs text-ink-soft">
            <Users size={16} />
            Comparte tu código para empezar a competir con amigos.
          </li>
        )}
      </ul>
    </section>
  );
}
