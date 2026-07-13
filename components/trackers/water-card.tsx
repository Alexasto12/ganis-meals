"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { Droplets } from "lucide-react";
import HandMark from "@/components/ui/hand-mark";

const INK = "#33302e";

function GlassDoodle({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 32 40" className="h-9 w-7" aria-hidden>
      {/* vaso trapezoidal dibujado a mano */}
      {filled && (
        <motion.path
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          style={{ originY: 1 }}
          transition={{ type: "spring", bounce: 0.45, duration: 0.5 }}
          d="M8 14 L10.5 33 L21.5 33 L24 14 Z"
          fill="#8ecbff"
        />
      )}
      <path
        d="M6 6 C13 8 19 8 26 6 L23.5 34 C23.3 35.5 22.5 36 21 36 L11 36 C9.5 36 8.7 35.5 8.5 34 Z"
        fill="none"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Tracker de agua estilo Yazio: toca los vasos para llenar el día. */
export default function WaterCard({
  cups: initialCups,
  goal,
}: {
  cups: number;
  goal: number;
}) {
  const [cups, setCups] = useState(initialCups);
  const { mutate } = useSWRConfig();

  async function setWater(next: number) {
    const prev = cups;
    setCups(next); // optimista: el vaso se llena al instante
    try {
      const res = await fetch("/api/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cups: next }),
      });
      if (!res.ok) throw new Error();
      const body = await res.json();
      if (body.xpAwarded > 0) {
        toast.success(`¡Objetivo de agua conseguido! +${body.xpAwarded} XP 💧`);
        mutate("/api/state");
      }
    } catch {
      setCups(prev);
      toast.error("No se pudo guardar el agua. Inténtalo de nuevo.");
    }
  }

  return (
    <section className="card-doodle p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold">
          <HandMark type="underline" color="#4e7dd9">
            Agua de hoy
          </HandMark>
        </h2>
        <span className="flex items-center gap-1 font-hand text-sm font-bold text-ink-soft">
          <Droplets size={14} color="#4e7dd9" />
          {cups}/{goal}
        </span>
      </div>
      <div className="flex justify-between">
        {Array.from({ length: goal }, (_, i) => (
          <motion.button
            key={i}
            type="button"
            whileTap={{ scale: 0.8 }}
            aria-label={`${i + 1} vasos`}
            // Tocar el último vaso lleno lo vacía; cualquier otro fija el nivel.
            onClick={() => setWater(i + 1 === cups ? i : i + 1)}
          >
            <GlassDoodle filled={i < cups} />
          </motion.button>
        ))}
      </div>
      <p className="mt-2 text-center font-hand text-xs font-bold text-ink-soft">
        {cups >= goal
          ? "¡Hidratación completada! 💙"
          : `${goal - cups} vaso${goal - cups === 1 ? "" : "s"} para el +5 XP`}
      </p>
    </section>
  );
}
