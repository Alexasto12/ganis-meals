"use client";

import { useAppState } from "@/hooks/use-app-state";
import { ACHIEVEMENTS } from "@/lib/achievements";
import AchievementBadge from "@/components/gamification/achievement-badge";
import HandMark from "@/components/ui/hand-mark";

export default function AchievementsPage() {
  const { data, isLoading } = useAppState();
  const unlocked = new Set(data?.unlockedAchievements ?? []);

  return (
    <div className="space-y-5 pt-6">
      <header className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">
          <HandMark type="underline" color="#ffc940">
            Logros
          </HandMark>
        </h1>
        {data && (
          <span className="font-hand text-sm font-bold text-ink-soft">
            {unlocked.size} de {ACHIEVEMENTS.length}
          </span>
        )}
      </header>

      {isLoading ? (
        <div className="card-doodle h-80 animate-pulse bg-card/60" />
      ) : (
        <div className="card-doodle grid grid-cols-3 gap-x-2 gap-y-6 p-4">
          {ACHIEVEMENTS.map((achievement, i) => (
            <AchievementBadge
              key={achievement.id}
              achievement={achievement}
              unlocked={unlocked.has(achievement.id)}
              index={i}
            />
          ))}
        </div>
      )}

      <p className="text-center font-hand text-xs font-bold text-ink-soft">
        Cada logro desbloqueado suma +25 XP ✨
      </p>
    </div>
  );
}
