"use client";

import { Starburst } from "@/components/illustrations/doodles";

/** Insignia circular ilustrada con el nivel actual. */
export default function LevelBadge({
  level,
  size = 56,
}: {
  level: number;
  size?: number;
}) {
  return (
    <div
      className="relative grid place-items-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Nivel ${level}`}
    >
      <Starburst className="absolute inset-0" fill="#ffc940" />
      <span
        className="relative font-display font-semibold text-ink"
        style={{ fontSize: size * 0.38 }}
      >
        {level}
      </span>
    </div>
  );
}
