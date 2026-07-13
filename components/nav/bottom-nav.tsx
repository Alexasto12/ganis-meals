"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Home, NotebookText, Plus, UserRound, Users } from "lucide-react";
import { useAppUi } from "@/components/app-ui-context";

const LEFT = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/history", label: "Historial", icon: NotebookText },
];
// El social es primera ciudadanía: pestaña propia. Logros vive en Inicio/Perfil.
const RIGHT = [
  { href: "/social", label: "Amigos", icon: Users },
  { href: "/profile", label: "Perfil", icon: UserRound },
];

function NavItem({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className="relative flex flex-1 flex-col items-center gap-0.5 py-2"
    >
      <motion.span whileTap={{ scale: 0.85 }} className="grid place-items-center">
        <Icon
          size={23}
          strokeWidth={active ? 2.6 : 2}
          color={active ? "#ff8a3d" : "#7a7168"}
        />
      </motion.span>
      <span
        className={`text-[10px] font-semibold ${
          active ? "text-mango" : "text-ink-soft"
        }`}
      >
        {label}
      </span>
      {active && (
        <motion.span
          layoutId="nav-dot"
          className="absolute -bottom-0.5 h-1.5 w-1.5 rounded-full bg-mango"
        />
      )}
    </Link>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const { openLog } = useAppUi();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40">
      <div className="mx-auto w-full max-w-md border-t-2 border-ink bg-card/95 pb-safe backdrop-blur">
        <div className="flex items-end">
          {LEFT.map((item) => (
            <NavItem key={item.href} {...item} active={pathname === item.href} />
          ))}

          {/* Botón central de registro rápido: abre el bottom sheet. */}
          <div className="relative flex flex-1 justify-center">
            <motion.button
              type="button"
              aria-label="Registrar comida o ejercicio"
              onClick={openLog}
              whileTap={{ scale: 0.86, rotate: 6 }}
              className="-mt-7 grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-mango shadow-[3px_4px_0_rgb(51_48_46/0.25)]"
            >
              <Plus size={30} color="#fffdf7" strokeWidth={3} />
            </motion.button>
          </div>

          {RIGHT.map((item) => (
            <NavItem key={item.href} {...item} active={pathname === item.href} />
          ))}
        </div>
      </div>
    </nav>
  );
}
