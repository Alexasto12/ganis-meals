"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Starburst } from "@/components/illustrations/doodles";
import { confettiLevelUp } from "@/components/confetti";

const MESSAGES = [
  "¡Sigue así, esto ya es imparable!",
  "Cada registro suma. Y tú lo sabes.",
  "El cuaderno está que arde 🔥",
  "Constancia > motivación. Lo estás demostrando.",
  "Tu yo del futuro te está aplaudiendo.",
  "Nivel nuevo, misma disciplina.",
  "Esto ya no es suerte, es hábito.",
  "¡Qué barbaridad de progreso!",
];

export default function LevelUpModal({
  levelUp,
  onClose,
}: {
  levelUp: { from: number; to: number } | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (levelUp) confettiLevelUp();
  }, [levelUp]);

  return (
    <AnimatePresence>
      {levelUp && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-paper/95 px-8 text-center backdrop-blur-sm"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-hand text-xl font-bold text-ink-soft"
          >
            ¡Has subido de nivel!
          </motion.p>

          <div className="relative grid h-56 w-56 place-items-center">
            <motion.div
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
            >
              <Starburst className="h-full w-full" fill="#ffc940" />
            </motion.div>
            <motion.span
              initial={{ scale: 0, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 12, delay: 0.15 }}
              className="relative font-display text-8xl font-semibold text-ink"
            >
              {levelUp.to}
            </motion.span>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="max-w-xs font-display text-lg text-ink"
          >
            {MESSAGES[levelUp.to % MESSAGES.length]}
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileTap={{ scale: 0.94 }}
            onClick={onClose}
            className="wobble-sm border-2 border-ink bg-mango px-8 py-3 font-display text-lg font-semibold text-white shadow-[3px_4px_0_rgb(51_48_46/0.25)]"
          >
            ¡Seguimos!
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
