"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Flame, Star, Trophy } from "lucide-react";
import { useAppState } from "@/hooks/use-app-state";
import { useAppUi } from "@/components/app-ui-context";
import { ACHIEVEMENTS } from "@/lib/achievements";
import XpBar from "@/components/gamification/xp-bar";
import StreakFlame from "@/components/gamification/streak-flame";
import DailyQuests from "@/components/gamification/daily-quests";
import MacroRings from "@/components/rings/macro-rings";
import HandMark from "@/components/ui/hand-mark";
import { EmptyTodayDoodle } from "@/components/illustrations/doodles";

function Skeleton() {
  return (
    <div className="mt-6 space-y-4">
      {[88, 64, 64, 260, 180].map((h, i) => (
        <div
          key={i}
          className="card-doodle animate-pulse bg-card/60"
          style={{ height: h }}
        />
      ))}
    </div>
  );
}

function StatChip({
  icon: Icon,
  color,
  value,
  label,
}: {
  icon: typeof Flame;
  color: string;
  value: string | number;
  label: string;
}) {
  return (
    <div className="card-doodle flex flex-1 flex-col items-center gap-0.5 px-2 py-3">
      <Icon size={18} color={color} />
      <span className="font-display text-lg font-semibold leading-none text-ink">
        {value}
      </span>
      <span className="text-center text-[10px] font-semibold text-ink-soft">
        {label}
      </span>
    </div>
  );
}

export default function HomePage() {
  const { data, isLoading } = useAppState();
  const { openLog } = useAppUi();

  const rawDate = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  const dateLabel = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  if (isLoading || !data) {
    return (
      <div className="pt-6">
        <p className="font-hand text-sm font-bold text-ink-soft">{dateLabel}</p>
        <h1 className="font-display text-2xl font-semibold">Gains&Meals</h1>
        <Skeleton />
      </div>
    );
  }

  const firstName = data.user.name.split(" ")[0];
  const nothingToday =
    data.todayMacros.meals === 0 && data.todayMacros.exercises === 0;

  return (
    <div className="space-y-4 pt-6">
      {/* Cabecera "hoja de personaje": avatar + saludo + nivel de un vistazo. */}
      <section className="card-doodle flex items-center gap-3 p-4">
        {data.user.image ? (
          <Image
            src={data.user.image}
            alt={data.user.name}
            width={52}
            height={52}
            className="shrink-0 rounded-full border-2 border-ink"
          />
        ) : (
          <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-2 border-ink bg-mango-soft font-display text-xl font-semibold text-mango">
            {firstName.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-hand text-xs font-bold text-ink-soft">{dateLabel}</p>
          <h1 className="truncate font-display text-xl font-semibold text-ink">
            ¡Hola, {firstName}! ✍️
          </h1>
        </div>
      </section>

      <section className="card-doodle p-4">
        <XpBar
          level={data.level}
          into={data.levelProgress.into}
          span={data.levelProgress.span}
          pct={data.levelProgress.pct}
        />
      </section>

      {/* Tira de estadísticas rápidas: da contexto que antes solo vivía en Perfil/Logros. */}
      <div className="flex gap-3">
        <StatChip icon={Flame} color="#ff5d5d" value={data.streakDays} label="Días racha" />
        <StatChip icon={Star} color="#ffc940" value={data.xpTotal} label="XP total" />
        <StatChip
          icon={Trophy}
          color="#6bbf59"
          value={`${data.unlockedAchievements.