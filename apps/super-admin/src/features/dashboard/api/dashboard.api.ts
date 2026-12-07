import { apiClient } from "@/lib/api-client";
import { ConsoleStats } from "../types/stats.types";
import { toApiError } from "@/lib/api-error";

export async function getConsoleStats() {
  try {
    const res = await apiClient.get<ConsoleStats>("/admin/stats");
    return res.data;
  } catch (error) {
    throw toApiError(error, "Failed to load console stats.");
  }
}
