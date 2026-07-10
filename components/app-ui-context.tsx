"use client";

import { createContext, useContext } from "react";

export interface AppUi {
  openLog: () => void;
}

export const AppUiContext = createContext<AppUi>({ openLog: () => {} });

export function useAppUi() {
  return useContext(AppUiContext);
}
