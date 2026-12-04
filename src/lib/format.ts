export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

// "Dec 3, 2026"
export function formatFullDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

// "snippet" -> "Snippet", for one item's type (names are stored in lowercase)
export function formatTypeName(name: string) {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

// "snippet" -> "Snippets", for lists of a type (sidebar, usage stats)
export function formatTypeLabel(name: string) {
  return `${formatTypeName(name)}s`;
}

// "Brad Traversy" -> "BT", "brad" -> "B"
export function getInitials(name: string | null | undefined) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}
