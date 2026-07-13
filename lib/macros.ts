// Calculadora de macros: fórmula Mifflin-St Jeor (BMR) + factor de actividad
// (TDEE) + ajuste según objetivo. Sin dependencias de servidor: se usa tanto
// en la UI (preview instantáneo) como, si hiciera falta, desde una API route.

import type { DailyTargets, UserProfile } from "@/lib/types";

export const ACTIVITY_LEVELS: {
  id: UserProfile["activityLevel"];
  label: string;
  multiplier: number;
}[] = [
  { id: "sedentary", label: "Sedentaria (poco o ningún ejercicio)", multiplier: 1.2 },
  { id: "light", label: "Ligera (1-3 días/semana)", multiplier: 1.375 },
  { id: "moderate", label: "Moderada (3-5 días/semana)", multiplier: 1.55 },
  { id: "active", label: "Alta (6-7 días/semana)", multiplier: 1.725 },
  {
    id: "very_active",
    label: "Muy alta (entreno + trabajo físico)",
    multiplier: 1.9,
  },
];

export const GOALS: {
  id: UserProfile["goal"];
  label: string;
  emoji: string;
  kcalAdj: number; // ajuste sobre el TDEE
  proteinPerKg: number;
  fatPct: number; // % de las kcal totales que vienen de grasa
}[] = [
  { id: "lose", label: "Perder grasa", emoji: "🔥", kcalAdj: -0.2, proteinPerKg: 2.2, fatPct: 0.25 },
  { id: "maintain", label: "Mantenimiento", emoji: "⚖️", kcalAdj: 0, proteinPerKg: 1.8, fatPct: 0.3 },
  { id: "gain", label: "Ganar volumen", emoji: "📈", kcalAdj: 0.12, proteinPerKg: 2.0, fatPct: 0.25 },
  { id: "strength", label: "Ganar fuerza", emoji: "💪", kcalAdj: 0.05, proteinPerKg: 2.2, fatPct: 0.25 },
];

export const DEFAULT_PROFILE: UserProfile = {
  sex: "male",
  age: 30,
  heightCm: 175,
  weightKg: 75,
  activityLevel: "moderate",
  goal: "maintain",
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Calcula objetivos diarios a partir de un perfil físico y un objetivo.
 * BMR (Mifflin-St Jeor) × factor de actividad = TDEE, ajustado por objetivo.
 * La proteína se fija por kg de peso, la grasa como % de las kcal, y el
 * resto de kcal se reparte en carbohidratos.
 */
export function calculateTargets(profile: UserProfile): DailyTargets {
  const heightCm = clamp(profile.heightCm || 0, 100, 250);
  const weightKg = clamp(profile.weightKg || 0, 30, 300);
  const age = clamp(profile.age || 0, 14, 100);

  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (profile.sex === "male" ? 5 : -161);

  const activity =
    ACTIVITY_LEVELS.find((a) => a.id === profile.activityLevel) ?? ACTIVITY_LEVELS[2];
  const tdee = bmr * activity.multiplier;

  const goal = GOALS.find((g) => g.id === profile.goal) ?? GOALS[1];
  const kcal = clamp(Math.round(tdee * (1 + goal.kcalAdj)), 800, 8000);

  const protein_g = clamp(Math.round(weightKg * goal.proteinPerKg), 20, 500);
  const fat_g = clamp(Math.round((kcal * goal.fatPct) / 9), 10, 400);
  const remainingKcal = Math.max(0, kcal - protein_g * 4 - fat_g * 9);
  const carbs_g = clamp(Math.round(remainingKcal / 4), 0, 1000);

  return { kcal, protein_g, carbs_g, fat_g };
}
