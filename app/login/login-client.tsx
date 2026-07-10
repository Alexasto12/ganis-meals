"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { signIn } from "next-auth/react";
import { Flame, Sparkles, Trophy } from "lucide-react";
import { WelcomeDoodle } from "@/components/illustrations/doodles";
import HandMark from "@/components/ui/hand-mark";

const FEATURES = [
  { icon: Flame, label: "Rachas", color: "#ff8a3d", bg: "#ffe3cd" },
  { icon: Sparkles, label: "XP y niveles", color: "#d9a213", bg: "#fff3d1" },
  { icon: Trophy, label: "Logros", color: "#6bbf59", bg: "#e2f3dc" },
];

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.1.2 3.5 2.7h.2c2.3-2 3.8-5 3.8-8.6z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-.1.1-3.7 2.8-.1.2C3.3 21.3 7.4 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3A7.4 7.4 0 0 1 4.9 12c0-.8.1-1.6.3-2.3v-.3L1.4 6.6l-.1.1A12 12 0 0 0 0 12c0 1.9.5 3.8 1.3 5.4l4-3.1z"
      />
      <path
        fill="#EB4335"
        d="M12 4.6c2.3 0 3.8 1 4.7 1.8l3.4-3.3C18 1.2 15.2 0 12 0 7.4 0 3.3 2.7 1.3 6.6l4 3.1c.9-2.9 3.6-5.1 6.7-5.1z"
      />
    </svg>
  );
}

export default function LoginClient() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-8 pb-safe pt-safe text-center">
      <motion.div
        initial={{ opacity: 0, y: 16, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full"
      >
        <WelcomeDoodle className="mx-auto h-44 w-full max-w-xs" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-4 font-display text-4xl font-semibold text-ink"
      >
        <HandMark type="underline" color="#ff8a3d" delay={900}>
          Gains&Meals
        </HandMark>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mt-3 font-hand text-lg font-bold text-ink-soft"
      >
        Tu cuaderno de comidas y entrenos, escrito con tus palabras
      </motion.p>

      <motion.ul
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6 flex gap-3"
      >
        {FEATURES.map((f) => (
          <li
            key={f.label}
            className="wobble-xs flex items-center gap-1.5 border-2 border-ink px-2.5 py-1.5"
            style={{ background: f.bg }}
          >
            <f.icon size={14} color={f.color} />
            <span className="text-xs font-semibold text-ink">{f.label}</span>
          </li>
        ))}
      </motion.ul>

      <motion.button
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        whileTap={{ scale: 0.95 }}
        disabled={loading}
        onClick={() => {
          setLoading(true);
          signIn("google", { callbackUrl: "/" });
        }}
        className="card-doodle mt-10 flex w-full items-center justify-center gap-3 px-6 py-4 font-display text-lg font-semibold text-ink disabled:opacity-60"
      >
        <GoogleG />
        {loading ? "Abriendo Google…" : "Continuar con Google"}
      </motion.button>

      <p className="mt-4 text-[11px] text-ink-soft">
        Solo usamos tu cuenta de Google para identificarte. Sin contraseñas.
      </p>
    </div>
  );
}
