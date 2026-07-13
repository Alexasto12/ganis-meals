"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { AnimatePresence, motion } from "motion/react";
import { Check, Dumbbell, Trash2, Utensils, X } from "lucide-react";
import { toast } from "sonner";
import type { LogEntryView } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";
import { EmptyTodayDoodle } from "@/components/illustrations/doodles";

const LOGS_KEY = "/api/logs?limit=60";

function localDayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function dayLabel(key: string): string {
  if (key === localDayKey(0)) return "Hoy";
  if (key === localDayKey(1)) return "Ayer";
  const [y, m, d] = key.split("-").map(Number);
  const label = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const TABS = [
  { id: "all", label: "Todo" },
  { id: "meal", label: "Comidas" },
  { id: "exercise", label: "Entrenos" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function TabBar({ value, onChange }: { value: TabId; onChange: (v: TabId) => void }) {
  return (
    <div className="flex gap-2">
      {TABS.map((tab) => {
        const active = value === tab.id;
        return (
          <motion.button
            key={tab.id}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(tab.id)}
            className={`wobble-xs flex-1 border-2 border-ink py-2 text-xs font-semibold transition-colors ${
              active ? "bg-berry text-white" : "bg-card text-ink-soft"
            }`}
          >
            {tab.label}
          </motion.button>
        );
      })}
    </div>
  );
}

function LogCard({
  entry,
  index,
  onDeleted,
}: {
  entry: LogEntryView;
  index: number;
  onDeleted: (id: string) => void;
}) {
  const isMeal = entry.kind === "meal";
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/logs/${entry.id}?kind=${entry.kind}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.error ?? "No se pudo eliminar. Inténtalo de nuevo.");
        setDeleting(false);
        setConfirming(false);
        return;
      }
      toast.success("Registro eliminado");
      onDeleted(entry.id);
    } catch {
      toast.error("Sin conexión. Inténtalo de nuevo.");
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ delay: Math.min(index * 0.04, 0.4), duration: 0.25 }}
      className="card-doodle flex items-start gap-3 p-3.5"
    >
      <span
        className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink"
        style={{ background: isMeal ? "#ffe3cd" : "#ffe1e1" }}
      >
        {isMeal ? (
          <Utensils size={18} color="#ff8a3d" />
        ) : (
          <Dumbbell size={18} color="#ff5d5d" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm text-ink">{entry.rawText}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {isMeal ? (
            <>
              <span className="wobble-xs bg-sun-soft px-1.5 py-0.5 font-semibold text-ink">
                {entry.kcal} kcal
              </span>
              <span className="text-ink-soft">
                P {entry.protein_g}g · C {entry.carbs_g}g · G {entry.fat_g}g
              </span>
            </>
          ) : (
            <>
              <span className="wobble-xs bg-coral-soft px-1.5 py-0.5 font-semibold capitalize text-ink">
                {entry.type}
              </span>
              {entry.durationMin != null && (
                <span className="text-ink-soft">{entry.durationMin} min</span>
              )}
              {entry.sets != null && (
                <span className="text-ink-soft">{entry.sets} series</span>
              )}
            </>
          )}
        </div>

        <AnimatePresence>
          {confirming && (
            <mot