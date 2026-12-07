/** "deputy_principal" → "Deputy Principal". */
export const formatRole = (role: string) =>
  role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** ISO timestamp → "7 Dec 2026" in the viewer's locale. */
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
