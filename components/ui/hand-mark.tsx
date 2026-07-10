"use client";

import { useEffect, useState } from "react";
import { RoughNotation } from "react-rough-notation";

/**
 * Marca "dibujada a mano" (subrayado, círculo...) que se anima al montar.
 */
export default function HandMark({
  children,
  type = "underline",
  color = "#ff8a3d",
  delay = 400,
}: {
  children: React.ReactNode;
  type?: "underline" | "circle" | "box" | "highlight";
  color?: string;
  delay?: number;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <RoughNotation
      type={type}
      show={show}
      color={color}
      strokeWidth={2.5}
      padding={type === "circle" ? 8 : 3}
      animationDuration={600}
      multiline
    >
      {children}
    </RoughNotation>
  );
}
