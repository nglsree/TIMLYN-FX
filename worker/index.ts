/// <reference types="@cloudflare/workers-types" />
import { isValidEvent, LINKS, SECTIONS } from "../shared/events";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  STATS_KEY?: string; // secret: set with `npx wrangler secret put STATS_KEY` (locally: .dev.vars)
}

const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python/i;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // ── Record one anonymous event ──────────────────────────────
    if (url.pathname === "/api/track" && request.method === "POST") {
      // Only accept events sent from this site itself.
      const origin = request.headers.get("origin");
      if (origin && origin !== url.origin) return new Response(null, { status: 403 });
      // Skip obvious bots so they don't inflate the numbers.
      if (BOT_UA.test(request.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });

      let body: unknown;
      try {
        body = JSON.parse(await request.text());
      } catch {
        return new Response(null, { status: 400 });
      }
      if (!isValidEvent(body)) return new Response(null, { status: 400 });

      await env.DB.prepare("INSERT INTO events (type, target, ts) VALUES (?, ?, ?)")
        .bind(body.type, body.target, Date.now())
        .run();
      return new Response(null, { status: 204 });
    }

    // ── Read the totals (owner only) ────────────────────────────
    if (url.pathname === "/api/stats" && request.method === "GET") {
      const key = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
      if (!env.STATS_KEY || key !== env.STATS_KEY) return json({ error: "unauthorized" }, 401);

      const days = Math.min(Math.max(Number(url.searchParams.get("days")) || 30, 1), 365);
      const since = Date.now() - days * 86_400_000;

      const totals = await env.DB.prepare(
        "SELECT type, target, COUNT(*) AS n FROM events WHERE ts >= ? GROUP BY type, target",
      )
        .bind(since)
        .all<{ type: string; target: string; n: number }>();

      const daily = await env.DB.prepare(
        `SELECT strftime('%Y-%m-%d', ts / 1000, 'unixepoch') AS day,
                SUM(type = 'pageview') AS visits,
                SUM(type = 'outbound') AS clicks
         FROM events WHERE ts >= ? GROUP BY day ORDER BY day DESC`,
      )
        .bind(since)
        .all<{ day: string; visits: number; clicks: number }>();

      return json({ days, sections: SECTIONS, links: LINKS, totals: totals.results, daily: daily.results });
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "not found" }, 404);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
