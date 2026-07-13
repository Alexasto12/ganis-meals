"use client";

import { useState } from "react";
import Image from "next/image";
import useSWR, { useSWRConfig } from "swr";
import { motion } from "motion/react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ChevronRight, Flag, LogOut, Medal, Save, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useAppState } from "@/hooks/use-app-state";
import type { DailyTargets, TimelineItem } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";
import LevelBadge from "@/components/gamification/level-badge";
import MacroCalculator from "@/components/macros/macro-calculator";
import WeightCard from "@/components/trackers/weight-card";

function shortDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

const TIMELINE_STYLE = {
  start: { icon: Flag, bg: "#ffe3cd", color: "#ff8a3d" },
  level_up: { icon: Star, bg: "#fff3d1", color: "#d9a213" },
  achievement: { icon: Medal, bg: "#e2f3dc", color: "#6bbf59" },
} as const;

function Timeline() {
  const { data, isLoading } = useSWR<{ items: TimelineItem[] }>("/api/timeline");
  const items = data?.items ?? [];

  if (isLoading) {
    return <div className="card-doodle skeleton h-40" />;
  }

  return (
    <section className="card-doodle p-4">
      <h2 className="mb-3 font-display text-lg font-semibold">
        <HandMark type="underline" color="#6bbf59">
          Tu aventura
        </HandMark>
      </h2>
      <ul className="relative space-y-4 pl-1">
        <span
          aria-hidden
          className="absolute bottom-2 left-[18px] top-2 border-l-2 border-dashed border-line"
        />
        {items.map((item, i) => {
          const style = TIMELINE_STYLE[item.kind];
          const Icon = style.icon;
          return (
            <motion.li
              key={`${item.date}-${item.label}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.5) }}
              className="relative flex items-center gap-3"
            >
              <span
                className="z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink"
                style={{ background: style.bg }}
              >
                <Icon size={16} color={style.color} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{item.label}</p>
                <p className="font-hand text-xs font-bold text-ink-soft">
                  {shortDate(item.date)}
                </p>
              </div>
            </motion.li>
          );
        })}
        {items.length === 0 && (
          <li className="text-sm text-ink-soft">
            Tus hitos (niveles, logros...) aparecerán aquí.
          </li>
        )}
      </ul>
    </section>
  );
}

const FIELDS: { key: keyof DailyTargets; label: string; suffix: string }[] = [
  { key: "kcal", label: "Calorías", suffix: "kcal" },
  { key: "protein_g", label: "Proteína", suffix: "g" },
  { key: "carbs_g", label: "Carbohidratos", suffix: "g" },
  { key: "fat_g", label: "Grasa", suffix: "g" },
];

function TargetsForm() {
  const { data } = useAppState();
  const { mutate } = useSWRConfig();
  // Los cambios locales se superponen a los objetivos guardados: sin efectos.
  const [edits, setEdits] = useState<Partial<DailyTargets>>({});
  const [saving, setSaving] = useState(false);

  if (!data) {
    return <div className="card-doodle skeleton h-48" />;
  }
  const form: DailyTargets = { ...data.targets, ...edits };

  async function save() {
    if (!data || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyTargets: form, timezone: data.timezone }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.error ?? "No se pudieron guardar los objetivos");
        return;
      }
      toast.success("Objetivos guardados 🎯");
      mutate("/api/state");
    } catch {
      toast.error("Sin conexión. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card-doodle p-4">
      <h2 className="mb-3 font-display text-lg font-semibold">
        <HandMark type="underline" color="#4e7dd9">
          Objetivos diarios
        </HandMark>
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="mb-1 block font-hand text-xs font-bold text-ink-soft">
              {field.label} ({field.suffix})
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={form[field.key]}
              onChange={(e) =>
                setEdits({ ...edits, [field.key]: Number(e.target.value) })
              }
              className="wobble-xs w-full border-2 border-ink bg-card px-3 py-2 text-ink outline-none focus:border-berry"
            />
          </label>
        ))}
      </div>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={save}
        disabled={saving}
        className="wobble-sm mt-4 flex w-full items-center justify-center gap-2 border-2 border-ink bg-berry py-3 font-display font-semibold text-white shadow-[3px_4px_0_rgb(51_48_46/0.25)] disabled:opacity-50"
      >
        <Save size={18} />
        {saving ? "Guardando…" : "Guardar objetivos"}
      </motion.button>
      <p className="mt-2 text-center text-[11px] text-ink-soft">
        El bonus de +15 XP se gana terminando el día dentro de ±10% de estos
        objetivos.
      </p>
    </section>
  );
}

export default function ProfileClient({
  user,
}: {
  user: { name: string; email: string; image: string | null };
}) {
  const { data } = useAppState();

  return (
    <div className="space-y-4 pt-6">
      <h1 className="font-display text-2xl font-semibold text-ink">
        <HandMark type="underline" color="#ff8a3d">
          Perfil
        </HandMark>
      </h1>

      <section className="card-doodle flex items-center gap-4 p-4">
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name}
            width={60}
            height={60}
            className="rounded-full border-2 border-ink"
          />
        ) : (
          <span className="grid h-[60px] w-[60px] place-items-center rounded-full border-2 border-ink bg-mango-soft font-display text-2xl font-semibold text-mango">
            {user.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-semibold text-ink">
            {user.name}
          </p>
          <p className="truncate text-xs text-ink-soft">{user.email}</p>
          {data && (
            <p className="mt-0.5 font-hand text-xs font-bold text-ink-soft">
              {data.xpTotal} XP en total
            </p>
          )}
        </div>
        {data && <LevelBadge level={data.level} size={52} />}
      </section>

      {/* Logros salió del bottom nav (lo ocupa Amigos): acceso directo aquí. */}
      <Link
        href="/achievements"
        className="card-doodle flex items-center gap-3 p-3.5"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-leaf-soft">
          <Trophy size={17} color="#6bbf59" />
        </span>
        <span className="flex-1 font-display text-sm font-semibold text-ink">
          Tus logros
        </span>
        <ChevronRight size={18} className="text-ink-soft" />
      </Link>

      <WeightCard />
      <Timeline />
      <MacroCalculator />
      <TargetsForm />

      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="wobble-sm mx-auto flex items-center justify-center gap-2 border-2 border-ink bg-card px-6 py-2.5 font-display text-sm font-semibold text-ink-soft"
      >
        <LogOut size={16} />
        Cerrar sesión
      </motion.button>
    </div>
  );
}