"use client";

import confetti from "canvas-confetti";

const PALETTE = ["#ff8a3d", "#6bbf59", "#ff5d5d", "#4e7dd9", "#ffc940"];

/** Ráfaga breve, p. ej. al desbloquear un logro. */
export function confettiBurst() {
  confetti({
    particleCount: 60,
    spread: 70,
    startVelocity: 32,
    origin: { y: 0.35 },
    colors: PALETTE,
    disableForReducedMotion: true,
  });
}

/** Celebración grande de subida de nivel: varias ráfagas laterales. */
export function confettiLevelUp() {
  const end = Date.now() + 1200;
  const frame = () => {
    confetti({
      particleCount: 6,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.7 },
      colors: PALETTE,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 6,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.7 },
      colors: PALETTE,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  confetti({
    particleCount: 120,
    spread: 100,
    startVelocity: 42,
    origin: { y: 0.4 },
    colors: PALETTE,
    disableForReducedMotion: true,
  });
  frame();
}
