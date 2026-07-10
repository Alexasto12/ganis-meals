"use client";

import { useMemo, useState } from "react";
import { SWRConfig } from "swr";
import { AppUiContext } from "@/components/app-ui-context";
import BottomNav from "@/components/nav/bottom-nav";
import LogSheet from "@/components/log/log-sheet";
import LevelUpModal from "@/components/gamification/level-up-modal";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [logOpen, setLogOpen] = useState(false);
  const [levelUp, setLevelUp] = useState<{ from: number; to: number } | null>(
    null,
  );
  const ui = useMemo(() => ({ openLog: () => setLogOpen(true) }), []);

  return (
    <SWRConfig value={{ fetcher }}>
      <AppUiContext.Provider value={ui}>
        <main className="mx-auto w-full max-w-md px-4 pb-36 pt-safe">
          {children}
        </main>
        <LogSheet open={logOpen} onOpenChange={setLogOpen} onLevelUp={setLevelUp} />
        <LevelUpModal levelUp={levelUp} onClose={() => setLevelUp(null)} />
        <BottomNav />
      </AppUiContext.Provider>
    </SWRConfig>
  );
}
