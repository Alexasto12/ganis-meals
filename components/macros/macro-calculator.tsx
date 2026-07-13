"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { motion } from "motion/react";
import { Calculator } from "lucide-react";
import { toast } from "sonner";
import { ACTIVITY_LEVELS, calculateTargets, DEFAULT_PROFILE, GOALS } from "@/lib/macros";
import type { SettingsResponse, UserProfile } from "@/lib/types";
import HandMark from "@/components/ui/hand-mark";

const INPUT_CLASS =
  "wobble-xs w-full border-2 border-ink bg-card px-3 py-2 text-ink outline-none focus:border-mango";

export default function MacroCalculator() {
  const { data, isLoading } = useSWR<SettingsResponse>("/api/settings");
  const { mutate } = useSWRConfig();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loadedFromServer, setLoadedFromServer] = useState(false);
  const [saving, setSaving] = useState(false);

  // Precarga el perfil guardado la primera vez que llega (sin pisar ediciones
  // en curso del usuario en renders posteriores). Ajuste de estado durante el
  // render — el patrón recomendado por React en vez de un useEffect.
  if (data?.profile && !loadedFromServer) {
    setProfile({ ...DEFAULT_PROFILE, ...data.profile });
    setLoadedFromServer(true);
  }

  if (isLoading) {
    return <div className="card-doodle skeleton h-72" />;
  }

  const preview = calculateTargets(profile);

  async function apply() {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dailyTargets: preview,
          timezone: data?.timezone ?? "Europe/Madrid",
          profile,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.error ?? "No se pudieron aplicar las macros");
        return;
      }
      toast.success("¡Macros calculadas y aplicadas! 🧮");
      mutate("/api/state");
      mutate("/api/settings");
    } catch {
      toast.error("Sin conexión. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card-doodle p-4">
      <h2 className="mb-1 font-display text-lg font-semibold">
        <HandMark type="underline" color="#ffc940">
          Calculadora de macros
        </HandMark>
      </h2>
      <p className="mb-3 text-xs text-ink-soft">
        Con tu altura, peso y objetivo te proponemos calorías y macros de
        partida.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block font-hand text-xs font-bold text-ink-soft">
            Sexo
          </span>
          <select
            value={profile.sex}
            onChange={(e) =>
              setProfile({ ...profile, sex: e.target.value as UserProfile["sex"] })
            }
            className={INPUT_CLASS}
          >
            <option value="male">Hombre</option>
            <option value="female">Mujer</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-hand text-xs font-bold text-ink-soft">
            Edad
          </span>
          <input
            type="number"
            inputMode="numeric"
            value={profile.age}
            onChange={(e) => setProfile({ ...profile, age: Number(e.target.value) })}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block">
          <span className="mb-1 block font-hand text-xs font-bold text-ink-soft">
            Altura (cm)
          </span>
          <input
            type="number"
            inputMode="numeric"
            value={profile.heightCm}
            onChange={(e) =>
              setProfile({ ...profile, heightCm: Number(e.target.value) })
            }
            className={INPUT_CLASS}
          />
        </label>
        <label className="block">
          <span className="mb-1 block font-hand text-xs font-bold text-ink-soft">
            Peso (kg)
          </span>
          <input
            type="number"
            inputMode="numeric"
            value={profile.weightKg}
            onChange={(e) =>
              setProfile({ ...profile, weightKg: Number(e.target.value) })
            }
            className={INPUT_CLASS}
          />
        </label>
      </div>

      <label className="mt-3 block">
        <span className="mb-1 block font-hand text-xs font-bold text-ink-soft">
          Actividad
        </span>
        <select
          value={profile.activityLevel}
          onChange={(e) =>
            setProfile({
              ...profile,
              activityLevel: e.target.value as UserProfile["activityLevel"],
            })
          }
          className={INPUT_CLASS}
        >
          {ACTIVITY_LEVELS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-3">
        <span className="mb-1.5 block font-hand text-xs font-bold text-ink-soft">
          Objetivo
        </span>
        <div className="grid grid-cols-2 gap-2">
          {GOALS.map((g) => (
            <motion.button
              key={g.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setProfile({ ...profile, goal: g.id })}
              className={`wobble-xs border-2 border-ink px-2.5 py-2 text-xs font-semibold ${
                profile.goal === g.id ? "bg-mango text-white" : "bg-card text-ink"
              }`}
            >
              {g.emoji} {g.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="wobble-sm mt-4 border-2 border-ink bg-sun-soft p-3 text-center">
        <p className="font-display text-xl font-semibold text-ink">
          {preview.kcal} kcal
        </p>
        <p className="mt-0.5 text-xs text-ink-soft">
          P {preview.protein_g}g · C {preview.carbs_g}g · G {preview.fat_g}g
        </p>
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={apply}
        disabled={saving}
        className="wobble-sm mt-3 flex w-full items-center justify-center gap-2 border-2 border-ink bg-mango py-3 font-display font-semibold text-white shadow-[3px_4px_0_rgb(51_48_46/0.25)] disabled:opacity-50"
      >
        <Calculator size={18} />
        {saving ? "Aplicando…" : "Calcular y aplicar objetivos"}
      </motion.button>
    </section>
  );
}
