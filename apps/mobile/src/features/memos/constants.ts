import type { MemoPriority } from "./types";

/** Priority choices shown on the create and edit forms (labels match the memo card). */
export const PRIORITY_OPTIONS: { value: MemoPriority; label: string }[] = [
  { value: "low", label: "For Your Information" },
  { value: "standard", label: "Routine" },
  { value: "urgent", label: "Urgent" },
];
