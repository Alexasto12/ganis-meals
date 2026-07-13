"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { AnimatePresence, motion } from "motion/react";
import { Check, Dumbbell, Trash2, Utensils, X } from "lucide-react";
import { toast } from "sonner";
import type { LogEntryView } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";
import WeekChart from "@/components/charts/week-chart";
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
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 flex items-center gap-2 overflow-hidden"
            >
              <span className="text-xs font-semibold text-ink-soft">
                ¿Eliminar este registro?
              </span>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                aria-label="Confirmar eliminar"
                className="wobble-xs grid h-7 w-7 place-items-center border-2 border-ink bg-coral text-white disabled:opacity-50"
              >
                <Check size={14} />
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deleting}
                aria-label="Cancelar"
                className="wobble-xs grid h-7 w-7 place-items-center border-2 border-ink bg-card text-ink disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="font-hand text-xs font-bold text-ink-soft">{entry.time}</span>
        {!confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="Eliminar registro"
            className="grid h-6 w-6 place-items-center text-ink-soft/60 transition-colors hover:text-coral"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </motion.li>
  );
}

export default function HistoryPage() {
  const { data, isLoading } = useSWR<{ items: LogEntryView[] }>(LOGS_KEY);
  const { mutate } = useSWRConfig();
  const [tab, setTab] = useState<TabId>("all");

  function handleDeleted(id: string) {
    mutate(
      LOGS_KEY,
      (current: { items: LogEntryView[] } | undefined) =>
        current ? { ...current, items: current.items.filter((i) => i.id !== id) } : current,
      { revalidate: false },
    );
    // Las macros/racha de hoy y la gráfica semanal pueden haber cambiado.
    mutate("/api/state");
    mutate("/api/week");
  }

  const filtered = (data?.items ?? []).filter(
    (item) => tab === "all" || item.kind === tab,
  );

  const groups = new Map<string, LogEntryView[]>();
  for (const item of filtered) {
    const list = groups.get(item.day) ?? [];
    list.push(item);
    groups.set(item.day, list);
  }

  return (
    <div className="space-y-5 pt-6">
      <h1 className="font-display text-2xl font-semibold text-ink">
        <HandMark type="underline" color="#4e7dd9">
          Historial
        </HandMark>
      </h1>

      <WeekChart />

      <TabBar value={tab} onChange={setTab} />

      {isLoading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card-doodle skeleton h-20" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="card-doodle flex flex-col items-center p-8 text-center">
          <EmptyTodayDoodle className="h-36 w-full" />
          <p className="mt-2 font-hand text-base font-bold text-ink">
            Tu cuaderno está en blanco
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {tab === "all"
              ? "Cuando registres comidas y entrenos aparecerán aquí, día a día."
              : tab === "meal"
                ? "Aún no hay comidas registradas."
                : "Aún no hay entrenos registrados."}
          </p>
        </div>
      )}

      {[...groups.entries()].map(([day, items]) => (
        <section key={day}>
          <h2 className="mb-2 font-hand text-sm font-bold text-ink-soft">
            {dayLabel(day)}
          </h2>
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {items.map((entry, i) => (
                <LogCard key={entry.id} entry={entry} index={i} onDeleted={handleDeleted} />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  );
}
