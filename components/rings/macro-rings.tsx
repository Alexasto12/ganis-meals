"use client";

import { motion } from "motion/react";
import CountUp from "react-countup";
import type { DailyTargets, DayMacros } from "@/lib/types";

// Anillos estilo "Apple Fitness" pero con paleta de cuaderno:
// proteína (coral), carbos (sol), grasa (arándano). SVG propio + motion.

const RINGS = [
  { key: "protein_g", label: "Proteína", color: "#ff5d5d", track: "#ffe1e1", r: 84 },
  { key: "carbs_g", label: "Carbos", color: "#e0a816", track: "#fff3d1", r: 66 },
  { key: "fat_g", label: "Grasa", color: "#4e7dd9", track: "#e0e9fb", r: 48 },
] as const;

const STROKE = 13;

export default function MacroRings({
  macros,
  targets,
}: {
  macros: DayMacros;
  targets: DailyTargets;
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-56 w-56">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
          {RINGS.map((ring, i) => {
            const value = macros[ring.key];
            const target = targets[ring.key];
            const pct = target > 0 ? Math.min(1, value / target) : 0;
            const circumference = 2 * Math.PI * ring.r;
            return (
              <g key={ring.key}>
                <circle
                  cx="100"
                  cy="100"
                  r={ring.r}
                  fill="none"
                  stroke={ring.track}
                  strokeWidth={STROKE}
                />
                <motion.circle
                  cx="100"
                  cy="100"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: circumference * (1 - pct) }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.12 * i }}
                />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold leading-none text-ink">
            <CountUp end={macros.kcal} duration={1} preserveValue separator="." />
          </span>
          <span className="mt-1 font-hand text-xs font-bold text-ink-soft">
            de {targets.kcal} kcal
          </span>
        </div>
      </div>

      <ul className="mt-3 flex w-full flex-wrap justify-center gap-x-4 gap-y-1">
        {RINGS.map((ring) => {
          const value = macros[ring.key];
          const target = targets[ring.key];
          const over = value > target * 1.1;
          return (
            <li key={ring.key} className="flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full border-2 border-ink"
                style={{ background: ring.color }}
              />
              <span className="text-xs text-ink-soft">{ring.label}</span>
              <span
                className="text-xs font-semibold"
                style={{ color: over ? "#ff5d5d" : "#33302e" }}
              >
                {Math.round(value)}/{target}g
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
