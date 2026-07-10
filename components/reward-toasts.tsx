"use client";

import { toast } from "sonner";
import { Check, Flame, Medal } from "lucide-react";
import { confettiBurst } from "@/components/confetti";
import type { LogResponse } from "@/lib/types";

function RewardRow({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun-soft">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold text-ink">{title}</p>
        {subtitle && <p className="text-xs text-ink-soft">{subtitle}</p>}
      </div>
    </div>
  );
}

/** Feedback inmediato tras un registro: XP, retos y logros. */
export function showLogRewards(res: LogResponse) {
  const mainReason =
    res.entry.kind === "meal" ? "Comida apuntada" : "Entreno apuntado";

  toast(
    <RewardRow
      icon={<Flame size={17} color="#ff8a3d" />}
      title={`+${res.xpGained} XP 🔥`}
      subtitle={mainReason}
    />,
    { duration: 2600 },
  );

  res.questsCompleted.forEach((quest, i) => {
    setTimeout(() => {
      toast(
        <RewardRow
          icon={<Check size={17} color="#6bbf59" />}
          title="¡Reto completado!"
          subtitle={quest.description}
        />,
        { duration: 2600 },
      );
    }, 500 + i * 450);
  });

  res.newAchievements.forEach((achievement, i) => {
    setTimeout(() => {
      confettiBurst();
      toast(
        <RewardRow
          icon={<Medal size={17} color="#d9a213" />}
          title={`Logro: ${achievement.name}`}
          subtitle={achievement.description}
        />,
        { duration: 3200 },
      );
    }, 900 + i * 600);
  });
}
