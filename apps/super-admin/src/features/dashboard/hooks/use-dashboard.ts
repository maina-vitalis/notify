"use client";

import { useQuery } from "@tanstack/react-query";
import { getConsoleStats } from "../api/dashboard.api";

/** Live platform stats for the overview cards. */
export function useConsoleStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: getConsoleStats,
  });
}
