"use client";

import useSWR from "swr";
import type { StateResponse } from "@/lib/types";

export function useAppState() {
  return useSWR<StateResponse>("/api/state");
}
