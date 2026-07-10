"use client";

import { motion } from "motion/react";
import type { QuestView } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";

function DoodleCheckbox({ checked }: { checked: boolean }) {
  return (
    <span className="wobble-xs relative grid h-7 w-7 shrink-0 place-items-center border-2 border-ink bg-card">
      <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden>
        {checked && (
          <motion.path
            d="M6 15 L12 21 L23 7"
            fill="none"
            stroke="#6bbf59"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
        )}
      </svg>
    </span>
  );
}

export default function DailyQuests({ quests }: { quests: QuestView[] }) {
  const done = quests.filter((q) => q.completed).length;
  return (
    <section className="card-doodle p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold">
          <HandMark type="underline" color="#6bbf59">
            Retos de hoy
          </HandMark>
        </h2>
        <span className="font-hand text-sm font-bold text-ink-soft">
          {done}/{quests.length}
        </span>
      </div>
      <ul className="space-y-3">
        {quests.map((quest, i) => (
          <motion.li
            key={quest.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 * i, duration: 0.3 }}
            className="flex items-center gap-3"
          >
            <DoodleCheckbox checked={quest.completed} />
            <span
              className={`flex-1 text-sm ${
                quest.completed ? "text-ink-soft line-through" : "text-ink"
              }`}
            >
              {quest.description}
            </span>
            <span
              className={`wobble-xs px-1.5 py-0.5 text-[10px] font-bold ${
                quest.completed
                  ? "bg-leaf-soft text-leaf"
                  : "bg-sun-soft text-ink-soft"
              }`}
            >
              +5 XP
            </span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
