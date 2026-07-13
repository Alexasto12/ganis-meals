"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { MoonStar } from "lucide-react";
import HandMark from "@/components/ui/hand-mark";

// ponytail: meta fija 16:8 (el protocolo más popular de Yazio); si alguien
// pide 18:6 o ventanas custom, mover a user_settings.
const FAST_GOAL_H = 16;

function label(hours: number): string {
  if (hours >= FAST_GOAL_H) return "¡16 h completadas! Ayuno de libro 🌟";
  if (hours >= 12) return "Zona de quema: aguanta un poco más";
  if (hours >= 4) return "Ayuno en marcha";
  return "Digestión reciente";
}

/** Temporizador de ayuno estilo Yazio, calculado desde la última comida
 * registrada — sin estado propio ni configuración. */
export default function FastingCard({ lastMealAt }: { lastMealAt: string }) {
  // Tick por minuto para que el contador avance solo.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const elapsedMin = Math.max(0, Math.floor((now - Date.parse(lastMealAt)) / 60_000));
  const hours = Math.floor(elapsedMin / 60);
  const minutes = elapsedMin % 60;
  const pct = Math.min(1, elapsedMin / (FAST_GOAL_H * 60));

  return (
    <section className="card-doodle p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold">
          <HandMark type="underline" color="#9b59d0">
            Ayuno
          </HandMark>
        </h2>
        <span className="flex items-center gap-1 font-hand text-sm font-bold text-ink-soft">
          <MoonStar size={14} color="#9b59d0" />
          meta {FAST_GOAL_H} h
        </span>
      </div>

      <p className="font-display text-3xl font-semibold leading-none text-ink">
        {hours}
        <span className="text-base font-normal text-ink-soft"> h </span>
        {minutes}
        <span className="text-base font-normal text-ink-soft"> min</span>
      </p>

      <div className="wobble-xs mt-3 h-4 overflow-hidden border-2 border-ink bg-card">
        <motion.div
          className="h-full"
          style={{ background: pct >= 1 ? "#6bbf59" : "#9b59d0" }}
          initial={{ width: 0 }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <p className="mt-2 font-hand text-xs font-bold text-ink-soft">
        {label(hours)} · desde tu última comida
      </p>
    </section>
  );
}
