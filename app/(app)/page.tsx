"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Flame, Star, Trophy } from "lucide-react";
import { useAppState } from "@/hooks/use-app-state";
import { useAppUi } from "@/components/app-ui-context";
import { ACHIEVEMENTS } from "@/lib/achievements";
import XpBar from "@/components/gamification/xp-bar";
import StreakFlame from "@/components/gamification/streak-flame";
import DailyQuests from "@/components/gamification/daily-quests";
import MacroRings from "@/components/rings/macro-rings";
import WaterCard from "@/components/trackers/water-card";
import FastingCard from "@/components/trackers/fasting-card";
import HandMark from "@/components/ui/hand-mark";
import { EmptyTodayDoodle } from "@/components/illustrations/doodles";

function Skeleton() {
  return (
    <div className="mt-6 space-y-4">
      {[88, 64, 64, 260, 180].map((h, i) => (
        <div key={i} className="card-doodle skeleton" style={{ height: h }} />
      ))}
    </div>
  );
}

function StatChip({
  icon: Icon,
  color,
  value,
  label,
  href,
}: {
  icon: typeof Flame;
  color: string;
  value: string | number;
  label: string;
  href?: string;
}) {
  const body = (
    <>
      <Icon size={18} color={color} />
      <span className="font-display text-lg font-semibold leading-none text-ink">
        {value}
      </span>
      <span className="text-center text-[10px] font-semibold text-ink-soft">
        {label}
      </span>
    </>
  );
  const className = "card-doodle flex flex-1 flex-col items-center gap-0.5 px-2 py-3";
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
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
          value={`${data.unlockedAchievements.length}/${ACHIEVEMENTS.length}`}
          label="Logros"
          href="/achievements"
        />
      </div>

      <StreakFlame days={data.streakDays} />

      <section className="card-doodle p-4">
        <h2 className="mb-2 font-display text-lg font-semibold">
          <HandMark type="underline" color="#ff5d5d">
            Anillos de hoy
          </HandMark>
        </h2>
        <MacroRings macros={data.todayMacros} targets={data.targets} />
        <p className="mt-3 text-center font-hand text-xs font-bold text-ink-soft">
          {data.todayMacros.meals} comida{data.todayMacros.meals === 1 ? "" : "s"} ·{" "}
          {data.todayMacros.exercises} entreno
          {data.todayMacros.exercises === 1 ? "" : "s"} hoy
        </p>
      </section>

      {/* ponytail: la key remonta la tarjeta cuando cambia el valor del
          servidor; sincronía sin useEffect. Si molesta el replay de la
          animación, pasar a sync con useEffect. */}
      <WaterCard
        key={`water-${data.waterCups}`}
        cups={data.waterCups}
        goal={data.waterGoal}
      />

      {data.lastMealAt && <FastingCard lastMealAt={data.lastMealAt} />}

      <DailyQuests quests={data.quests} />

      {nothingToday && (
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="card-doodle flex flex-col items-center p-6 text-center"
        >
          <EmptyTodayDoodle className="h-36 w-full" />
          <p className="mt-2 font-hand text-base font-bold text-ink">
            Aún no has registrado nada hoy
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            La página de hoy está en blanco. ¡Estrénala!
          </p>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={openLog}
            className="wobble-sm mt-4 border-2 border-ink bg-leaf px-6 py-2.5 font-display font-semibold text-white shadow-[3px_4px_0_rgb(51_48_46/0.25)]"
          >
            Registrar algo
          </motion.button>
        </motion.section>
      )}
    </div>
  );
}
