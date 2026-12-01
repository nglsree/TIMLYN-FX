import type { EventType } from "../shared/events";

// Anonymous, cookieless event tracking.
// - Sends only { type, target } to our own /api/track endpoint. No IDs, no cookies, no fingerprinting.
// - Respects Do Not Track and Global Privacy Control: if either is on, nothing is sent.
// - Owner opt-out: open the page once with ?notrack (and ?track to undo) so your own visits don't count.

const OPT_OUT_KEY = "timlyn:notrack";

function ownerOptOut(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has("notrack")) localStorage.setItem(OPT_OUT_KEY, "1");
    if (q.has("track")) localStorage.removeItem(OPT_OUT_KEY);
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
export const trackingEnabled = !(nav.doNotTrack === "1" || nav.globalPrivacyControl === true || ownerOptOut());

export function track(type: EventType, target: string) {
  if (!trackingEnabled) return;
  const body = JSON.stringify({ type, target });
  // sendBeacon survives the page being left (important for outbound clicks).
  const sent = navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }));
  if (!sent) fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
}

/** Record each section once per page load, as soon as any part of it is in the top 80% of the screen
 *  (works for short and very tall sections, and for fast flick-scrolling on phones). */
export function observeSections(ids: readonly string[]) {
  const seen = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const id = e.target.id;
        if (e.isIntersecting && !seen.has(id)) {
          seen.add(id);
          track("section_view", id);
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -20% 0px", threshold: 0 },
  );
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
  return () => io.disconnect();
}
