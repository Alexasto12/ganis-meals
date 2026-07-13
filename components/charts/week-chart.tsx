"use client";

import useSWR from "swr";
import { motion } from "motion/react";
import { Dumbbell } from "lucide-react";
import type { WeekResponse } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";

function dayInitial(key: string): string {
  const d = new Date(`${key}T12:00:00Z`);
  return new Intl.DateTimeFormat("es-ES", { weekday: "narrow", timeZone: "UTC" })
    .format(d)
    .toUpperCase();
}

/** Barras de kcal de los últimos 7 días con la línea del objetivo. */
export default function WeekChart() {
  const { data, isLoading } = useSWR<WeekResponse>("/api/week");

  if (isLoading || !data) {
    return <div className="card-doodle skeleton h-44" />;
  }

  const max = Math.max(data.targetKcal * 1.15, ...data.days.map((d) => d.kcal), 1);
  const targetPct = (data.targetKcal / max) * 100;

  return (
    <section className="card-doodle p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold">
          <HandMark type="underline" color="#e0a816">
            Tu semana
          </HandMark>
        </h2>
        <span className="font-hand text-xs font-bold text-ink-soft">
          objetivo {data.targetKcal} kcal
        </span>
      </div>

      <div className="relative h-32">
        {/* línea del objetivo, discontinua como trazada con regla a mano */}
        <div
          className="absolute inset-x-0 border-t-2 border-dashed border-ink/30"
          style={{ bottom: `${targetPct}%` }}
        />
        <div className="flex h-full items-end justify-between gap-2">
          {data.days.map((day, i) => {
            const isToday = i === data.days.length - 1;
            const over = data.targetKcal > 0 && day.kcal > data.targetKcal * 1.1;
            return (
              <div key={day.day} className="flex h-full flex-1 flex-col justify-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(day.kcal / max) * 100}%` }}
                  transition={{ delay: i * 0.06, duration: 0.5, ease: "easeOut" }}
                  className="wobble-xs w-full border-2 border-ink"
                  style={{
                    background: over ? "#ffb3b3" : isToday ? "#ff8a3d" : "#ffd9a8",
                    minHeight: day.kcal > 0 ? 8 : 0,
                    borderWidth: day.kcal > 0 ? 2 : 0,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-1.5 flex justify-between gap-2">
        {data.days.map((day, i) => (
          <div key={day.day} className="flex flex-1 flex-col items-center gap-0.5">
            <span
              className={`text-[10px] font-bold ${
                i === data.days.length - 1 ? "text-mango" : "text-ink-soft"
              }`}
            >
              {dayInitial(day.day)}
            </span>
            {day.exercises > 0 && <Dumbbell size={11} color="#ff5d5d" />}
          </div>
        ))}
      </div>
    </section>
  );
}
