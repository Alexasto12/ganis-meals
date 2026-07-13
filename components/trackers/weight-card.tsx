"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { motion } from "motion/react";
import { Scale, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import type { WeightEntry } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";

const KEY = "/api/weight";

/** Gráfica de línea a mano alzada con los últimos pesos. */
function Sparkline({ items }: { items: WeightEntry[] }) {
  const shown = items.slice(-14);
  if (shown.length < 2) return null;

  const w = 280;
  const h = 72;
  const pad = 8;
  const values = shown.map((i) => i.weightKg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.5);

  const points = shown.map((item, i) => ({
    x: pad + (i * (w - pad * 2)) / (shown.length - 1),
    y: pad + (1 - (item.weightKg - min) / span) * (h - pad * 2),
  }));
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 w-full">
      <motion.path
        d={path}
        fill="none"
        stroke="#4e7dd9"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="3.5"
          fill={i === points.length - 1 ? "#ff8a3d" : "#fffdf7"}
          stroke="#33302e"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}

export default function WeightCard() {
  const { data, isLoading } = useSWR<{ items: WeightEntry[] }>(KEY);
  const { mutate } = useSWRConfig();
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);

  if (isLoading || !data) {
    return <div className="card-doodle skeleton h-40" />;
  }

  const items = data.items;
  const last = items[items.length - 1];
  const prev = items[items.length - 2];
  const delta = last && prev ? last.weightKg - prev.weightKg : null;

  async function save() {
    const weightKg = Number(input.replace(",", "."));
    if (!weightKg || weightKg < 20 || weightKg > 400 || saving) {
      if (input) toast.error("Escribe un peso entre 20 y 400 kg");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(KEY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weightKg }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.error ?? "No se pudo guardar el peso");
        return;
      }
      toast.success("Peso apuntado ⚖️");
      setInput("");
      mutate(KEY);
    } catch {
      toast.error("Sin conexión. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card-doodle p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold">
          <HandMark type="underline" color="#4e7dd9">
            Peso
          </HandMark>
        </h2>
        {last && (
          <span className="font-hand text-sm font-bold text-ink-soft">
            {last.weightKg} kg
            {delta !== null && delta !== 0 && (
              <span
                className="ml-1.5 inline-flex items-center gap-0.5"
                style={{ color: delta < 0 ? "#6bbf59" : "#ff8a3d" }}
              >
                {delta < 0 ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
                {Math.abs(delta).toFixed(1)}
              </span>
            )}
          </span>
        )}
      </div>

      <Sparkline items={items} />
      {items.length < 2 && (
        <p className="flex items-center gap-1.5 py-1 text-xs text-ink-soft">
          <Scale size={14} />
          Apunta tu peso un par de días y verás aquí tu progreso dibujado.
        </p>
      )}

      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          inputMode="decimal"
          placeholder="Peso de hoy (kg)"
          className="wobble-xs min-w-0 flex-1 border-2 border-ink bg-card px-3 py-2 text-ink outline-none placeholder:text-ink-soft/60 focus:border-berry"
        />
        <motion.button
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={save}
          disabled={saving || !input.trim()}
          className="wobble-xs shrink-0 border-2 border-ink bg-berry px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Guardando…" : "Apuntar"}
        </motion.button>
      </div>
    </section>
  );
}
