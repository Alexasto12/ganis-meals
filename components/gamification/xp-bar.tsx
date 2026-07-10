"use client";

import { motion } from "motion/react";
import CountUp from "react-countup";
import LevelBadge from "@/components/gamification/level-badge";

export default function XpBar({
  level,
  into,
  span,
  pct,
}: {
  level: number;
  into: number;
  span: number;
  pct: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <LevelBadge level={level} />
      <div className="flex-1">
        <div className="mb-1 flex items-baseline justify-between">
          <span className="font-hand text-sm font-bold text-ink">
            Nivel {level}
          </span>
          <span className="text-xs text-ink-soft">
            <CountUp end={into} duration={1} preserveValue /> / {span} XP
          </span>
        </div>
        <div className="wobble-xs h-4 overflow-hidden border-2 border-ink bg-card">
          <motion.div
            className="h-full rounded-r-full bg-gradient-to-r from-sun to-mango"
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(3, pct * 100)}%` }}
            transition={{ type: "spring", stiffness: 55, damping: 16 }}
          />
        </div>
      </div>
    </div>
  );
}
