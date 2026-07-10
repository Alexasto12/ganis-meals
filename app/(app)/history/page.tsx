"use client";

import useSWR from "swr";
import { motion } from "motion/react";
import { Dumbbell, Utensils } from "lucide-react";
import type { LogEntryView } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";
import { EmptyTodayDoodle } from "@/components/illustrations/doodles";

function localDayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function dayLabel(key: string): string {
  if (key === localDayKey(0)) return "Hoy";
  if (key === localDayKey(1)) return "Ayer";
  const [y, m, d] = key.split("-").map(Number);
  const label = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function LogCard({ entry, index }: { entry: LogEntryView; index: number }) {
  const isMeal = entry.kind === "meal";
  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.4), duration: 0.25 }}
      className="card-doodle flex items-start gap-3 p-3.5"
    >
      <span
        className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink"
        style={{ background: isMeal ? "#ffe3cd" : "#ffe1e1" }}
      >
        {isMeal ? (
          <Utensils size={18} color="#ff8a3d" />
        ) : (
          <Dumbbell size={18} color="#ff5d5d" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm text-ink">{entry.rawText}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {isMeal ? (
            <>
              <span className="wobble-xs bg-sun-soft px-1.5 py-0.5 font-semibold text-ink">
                {entry.kcal} kcal
              </span>
              <span className="text-ink-soft">
                P {entry.protein_g}g · C {entry.carbs_g}g · G {entry.fat_g}g
              </span>
            </>
          ) : (
            <>
              <span className="wobble-xs bg-coral-soft px-1.5 py-0.5 font-semibold capitalize text-ink">
                {entry.type}
              </span>
              {entry.durationMin != null && (
                <span className="text-ink-soft">{entry.durationMin} min</span>
              )}
              {entry.sets != null && (
                <span className="text-ink-soft">{entry.sets} series</span>
              )}
            </>
          )}
        </div>
      </div>
      <span className="font-hand text-xs font-bold text-ink-soft">
        {entry.time}
      </span>
    </motion.li>
  );
}

export default function HistoryPage() {
  const { data, isLoading } = useSWR<{ items: LogEntryView[] }>(
    "/api/logs?limit=60",
  );

  const groups = new Map<string, LogEntryView[]>();
  for (const item of data?.items ?? []) {
    const list = groups.get(item.day) ?? [];
    list.push(item);
    groups.set(item.day, list);
  }

  return (
    <div className="space-y-5 pt-6">
      <h1 className="font-display text-2xl font-semibold text-ink">
        <HandMark type="underline" color="#4e7dd9">
          Historial
        </HandMark>
      </h1>

      {isLoading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card-doodle h-20 animate-pulse bg-card/60" />
          ))}
        </div>
      )}

      {!isLoading && (data?.items.length ?? 0) === 0 && (
        <div className="card-doodle flex flex-col items-center p-8 text-center">
          <EmptyTodayDoodle className="h-36 w-full" />
          <p className="mt-2 font-hand text-base font-bold text-ink">
            Tu cuaderno está en blanco
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Cuando registres comidas y entrenos aparecerán aquí, día a día.
          </p>
        </div>
      )}

      {[...groups.entries()].map(([day, items]) => (
        <section key={day}>
          <h2 className="mb-2 font-hand text-sm font-bold text-ink-soft">
            {dayLabel(day)}
          </h2>
          <ul className="space-y-3">
            {items.map((entry, i) => (
              <LogCard key={entry.id} entry={entry} index={i} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
