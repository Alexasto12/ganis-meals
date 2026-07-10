"use client";

import { motion } from "motion/react";
import {
  CalendarCheck,
  Crosshair,
  Crown,
  Dumbbell,
  Flame,
  Lock,
  Medal,
  NotebookPen,
  Sparkles,
  Star,
  Target,
  Utensils,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { BadgeBlob } from "@/components/illustrations/doodles";
import type { Achievement } from "@/lib/achievements";

const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  dumbbell: Dumbbell,
  "notebook-pen": NotebookPen,
  medal: Medal,
  flame: Flame,
  "calendar-check": CalendarCheck,
  zap: Zap,
  crown: Crown,
  target: Target,
  crosshair: Crosshair,
  star: Star,
  sparkles: Sparkles,
};

const COLORS: Record<string, { fill: string; icon: string }> = {
  mango: { fill: "#ffe3cd", icon: "#ff8a3d" },
  leaf: { fill: "#e2f3dc", icon: "#6bbf59" },
  coral: { fill: "#ffe1e1", icon: "#ff5d5d" },
  berry: { fill: "#e0e9fb", icon: "#4e7dd9" },
  sun: { fill: "#fff3d1", icon: "#d9a213" },
};

export default function AchievementBadge({
  achievement,
  unlocked,
  index = 0,
}: {
  achievement: Pick<Achievement, "id" | "name" | "description" | "icon" | "color">;
  unlocked: boolean;
  index?: number;
}) {
  const Icon = ICONS[achievement.icon] ?? Star;
  const palette = COLORS[achievement.color] ?? COLORS.mango;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 18,
        delay: 0.05 * index,
      }}
      className="flex flex-col items-center gap-1.5 text-center"
    >
      <div
        className={`relative h-20 w-20 ${unlocked ? "" : "opacity-60 grayscale"}`}
      >
        <BadgeBlob
          fill={unlocked ? palette.fill : "#efe9dd"}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 grid place-items-center">
          <Icon size={30} color={unlocked ? palette.icon : "#a89c8e"} strokeWidth={2.4} />
        </div>
        {!unlocked && (
          <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-card">
            <Lock size={12} color="#7a7168" />
          </span>
        )}
      </div>
      <p className="font-display text-xs font-semibold leading-tight text-ink">
        {achievement.name}
      </p>
      <p className="text-[10px] leading-tight text-ink-soft">
        {achievement.description}
      </p>
    </motion.div>
  );
}
