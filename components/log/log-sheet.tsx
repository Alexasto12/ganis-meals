"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { motion } from "motion/react";
import { PencilLine, Send } from "lucide-react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { showLogRewards } from "@/components/reward-toasts";
import type { LogResponse } from "@/lib/types";

const PLACEHOLDERS = [
  "2 huevos revueltos con tostada y aguacate",
  "45 min de pesas: press banca 4x8 y remo",
  "ensalada de pollo con arroz, y de postre un yogur",
  "salir a correr 30 minutos suaves",
];

export default function LogSheet({
  open,
  onOpenChange,
  onLevelUp,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLevelUp: (info: { from: number; to: number }) => void;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const { mutate } = useSWRConfig();
  const placeholder =
    PLACEHOLDERS[new Date().getMinutes() % PLACEHOLDERS.length];

  async function submit() {
    const trimmed = text.trim();
    if (trimmed.length < 2 || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? "Algo ha fallado, inténtalo de nuevo");
        return;
      }
      const result = data as LogResponse;
      setText("");
      onOpenChange(false);
      showLogRewards(result);
      if (result.leveledUp) {
        setTimeout(() => onLevelUp(result.leveledUp!), 700);
      }
      // Refresca estado e historial en todas las pantallas.
      mutate("/api/state");
      mutate(
        (key) => typeof key === "string" && key.startsWith("/api/logs"),
      );
      mutate("/api/timeline");
    } catch {
      toast.error("Sin conexión. Inténtalo de nuevo en un momento.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-[60] mx-auto w-full max-w-md rounded-t-[26px] border-2 border-b-0 border-ink bg-paper outline-none">
          <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-line" />
          <div className="px-5 pb-safe">
            <div className="pb-6 pt-4">
              <Drawer.Title className="font-display text-xl font-semibold text-ink">
                ¿Qué has hecho? ✏️
              </Drawer.Title>
              <Drawer.Description className="mt-1 font-hand text-sm font-bold text-ink-soft">
                Cuéntamelo como se lo contarías a un amigo
              </Drawer.Description>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Ej: ${placeholder}`}
                rows={4}
                maxLength={500}
                autoFocus
                className="wobble-sm mt-4 w-full resize-none border-2 border-ink bg-card p-4 text-ink outline-none placeholder:text-ink-soft/60 focus:border-mango"
              />
              <div className="mt-1 text-right text-[11px] text-ink-soft">
                {text.length}/500
              </div>

              <motion.button
                type="button"
                onClick={submit}
                disabled={sending || text.trim().length < 2}
                whileTap={{ scale: 0.95 }}
                className="wobble-sm mt-3 flex w-full items-center justify-center gap-2 border-2 border-ink bg-mango py-3.5 font-display text-lg font-semibold text-white shadow-[3px_4px_0_rgb(51_48_46/0.25)] disabled:opacity-50"
              >
                {sending ? (
                  <>
                    <motion.span
                      animate={{ rotate: [0, -18, 12, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.9 }}
                    >
                      <PencilLine size={20} />
                    </motion.span>
                    Apuntando en el cuaderno…
                  </>
                ) : (
                  <>
                    <Send size={19} />
                    Registrar
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
