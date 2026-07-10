"use client";

import { motion } from "motion/react";
import CountUp from "react-countup";
import { FlameDoodle } from "@/components/illustrations/doodles";

// La llama cambia de color según umbrales de racha: 3, 7, 14 y 30 días.
function tierFor(days: number) {
  if (days >= 30)
    return { fill: "#9b59d0", inner: "#e6d4f7", label: "¡Modo leyenda!" };
  if (days >= 14)
    return { fill: "#4e7dd9", inner: "#e0e9fb", label: "Llama azul: imparable" };
  if (days >= 7) return { fill: "#ff5d5d", inner: "#ffe1e1", label: "¡On fire!" };
  if (days >= 3)
    return { fill: "#ff8a3d", inner: "#ffe3cd", label: "Cogiendo ritmo" };
  if (days >= 1) return { fill: "#ffc940", inner: "#fff3d1", label: "Primera chispa" };
  return { fill: "#e8dcc8", inner: "#fdf6ec", label: "Enciende tu racha hoy" };
}

const THRESHOLDS = [3, 7, 14, 30];

export default function StreakFlame({ days }: { days: number }) {
  const tier = tierFor(days);
  return (
    <div className="card-doodle flex items-center gap-4 p-4">
      <motion.div
        animate={
          days > 0
            ? { rotate: [-2.5, 2.5, -2.5], scale: [1, 1.05, 1] }
            : undefined
        }
        transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
        className="h-16 w-16 shrink-0"
      >
        <FlameDoodle fill={tier.fill} inner={tier.inner} className="h-full w-full" />
      </motion.div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-3xl font-semibold leading-none text-ink">
          <CountUp end={days} duration={1.2} preserveValue />
          <span className="ml-1.5 text-base font-normal text-ink-soft">
            {days === 1 ? "día de racha" : "días de racha"}
          </span>
        </p>
        <p className="mt-1 font-hand text-sm font-bold" style={{ color: days > 0 ? tier.fill : "#7a7168" }}>
          {tier.label}
        </p>
        <div className="mt-2 flex items-center gap-2">
          {THRESHOLDS.map((t) => (
            <span
              key={t}
              className="wobble-xs border px-1.5 py-0.5 text-[10px] font-semibold"
              style={{
                borderColor: days >= t ? tierFor(t).fill : "#e8dcc8",
                color: days >= t ? tierFor(t).fill : "#a89c8e",
                background: days >= t ? `${tierFor(t).inner}` : "transparent",
              }}
            >
              {t}d
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
