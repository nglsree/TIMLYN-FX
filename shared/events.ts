// The complete list of things this page can record. Shared by the page and the Worker,
// so the Worker rejects anything not on this list (no junk or made-up events in your numbers).

// Home page (your design) sections first, then the older /full page's sections.
export const SECTIONS = ["hero", "features", "dream", "tools", "workflow", "perks", "join"] as const;

// Pages that count as a "visit": home (your design), /soon (Y2K teaser) and /full (older long page).
export const PAGES = ["home", "soon", "full"] as const;

export const LINKS = [
  "youtube:learn",
  "youtube:teaser",
  "youtube:nav",
  "youtube:hero",
  "instagram:hero",
  "youtube:join",
  "instagram:join",
  "youtube:footer",
  "instagram:footer",
] as const;

export type EventType = "pageview" | "section_view" | "outbound";

export type TrackPayload = { type: EventType; target: string };

export function isValidEvent(p: unknown): p is TrackPayload {
  if (!p || typeof p !== "object") return false;
  const { type, target } = p as Record<string, unknown>;
  if (typeof target !== "string") return false;
  if (type === "pageview") return (PAGES as readonly string[]).includes(target);
  if (type === "section_view") return (SECTIONS as readonly string[]).includes(target);
  if (type === "outbound") return (LINKS as readonly string[]).includes(target);
  return false;
}
