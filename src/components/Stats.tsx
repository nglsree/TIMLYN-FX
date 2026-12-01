import { useState } from "react";

type Data = {
  days: number;
  sections: string[];
  links: string[];
  totals: { type: string; target: string; n: number }[];
  daily: { day: string; visits: number; clicks: number }[];
};

const KEY_STORE = "timlyn:statsKey";

function pct(n: number, of: number) {
  return of ? `${Math.round((n / of) * 1000) / 10}%` : "—";
}

/** Private stats page at /stats. Real counts straight from the database, nothing estimated. */
export default function Stats() {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY_STORE) ?? "");
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  async function load(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    const res = await fetch(`/api/stats?days=${days}`, { headers: { authorization: `Bearer ${key}` } }).catch(
      () => null,
    );
    if (!res) return setError("Couldn't reach the stats API. Is the Worker running? (npm run local)");
    if (res.status === 401) return setError("Wrong key.");
    if (!res.ok) return setError(`Error ${res.status}`);
    sessionStorage.setItem(KEY_STORE, key);
    setData(await res.json());
  }

  const count = (type: string, target?: string) =>
    data?.totals.filter((t) => t.type === type && (!target || t.target === target)).reduce((s, t) => s + t.n, 0) ??
    0;
  const visits = count("pageview");
  const clicks = count("outbound");

  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <h1 className="text-3xl">
        <span className="liquid-chrome liquid-sm">TIMLYN</span><span className="liquid-green liquid-sm">.FX</span> · experiment stats
      </h1>
      <p className="mt-2 text-sm text-muted">
        Real counts from the database. Bots, Do-Not-Track visitors and owner-opted-out browsers are not counted.
      </p>

      <form onSubmit={load} className="mt-6 flex flex-wrap gap-3">
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Stats key"
          aria-label="Stats key"
          className="min-w-0 flex-1 rounded-lg border border-line bg-panel px-4 py-2"
        />
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          aria-label="Time range"
          className="rounded-lg border border-line bg-panel px-3 py-2"
        >
          {[1, 7, 30, 90, 365].map((d) => (
            <option key={d} value={d}>
              Last {d} day{d > 1 ? "s" : ""}
            </option>
          ))}
        </select>
        <button className="rounded-lg bg-neon px-5 py-2 font-semibold text-black">Load</button>
      </form>
      {error && <p className="mt-3 text-mint">{error}</p>}

      {data && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["Visits", visits.toString()],
              ["Channel link clicks", clicks.toString()],
              ["Click-through rate", pct(clicks, visits)],
            ].map(([label, value]) => (
              <div key={label} className="chrome-edge rounded-2xl p-5">
                <p className="text-sm text-muted">{label}</p>
                <p className="mt-1 text-3xl font-black">{value}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-bold">Section views</h2>
          <p className="text-sm text-muted">How far down people get. % = share of visits that saw the section.</p>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {data.sections.map((s) => (
                <tr key={s} className="border-b border-line">
                  <td className="py-2">{s}</td>
                  <td className="py-2 text-right font-mono">{count("section_view", s)}</td>
                  <td className="w-20 py-2 text-right font-mono text-muted">{pct(count("section_view", s), visits)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="mt-10 text-xl font-bold">Outbound clicks by button</h2>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {data.links.map((l) => (
                <tr key={l} className="border-b border-line">
                  <td className="py-2">{l}</td>
                  <td className="py-2 text-right font-mono">{count("outbound", l)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="mt-10 text-xl font-bold">By day (UTC)</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2 text-left font-normal">Day</th>
                <th className="py-2 text-right font-normal">Visits</th>
                <th className="py-2 text-right font-normal">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {data.daily.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-3 text-muted">
                    No events yet.
                  </td>
                </tr>
              )}
              {data.daily.map((d) => (
                <tr key={d.day} className="border-b border-line">
                  <td className="py-2">{d.day}</td>
                  <td className="py-2 text-right font-mono">{d.visits}</td>
                  <td className="py-2 text-right font-mono">{d.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}
