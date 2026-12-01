# TIMLYN.FX — experiment landing page

A one-page site showing the ways to edit short-form video (AI editing, code-built motion, ffmpeg, sourcing,
style templates, timeline editors), with Subscribe/Follow buttons for YouTube and Instagram, and
**anonymous, cookieless tracking** of visits, section views and channel-link clicks.

## Run it on your computer

```powershell
npm install
```

```powershell
npm run local
```

Then open http://127.0.0.1:8787. Your private numbers are at http://127.0.0.1:8787/stats (local key: `local-test-key`, set in `.dev.vars`).

`npm run dev` also works for quick design changes (hot reload), but tracking only runs with `npm run local`.

## Where things are

| File | What it is |
|---|---|
| `src/config.ts` | **Your channel links**. Edit this first. |
| `src/components/Home.tsx` + `src/home.css` | **Home page**, built from your design (`design/timlyn-design.webp`) |
| `public/art/` | Chrome artwork cut from your design (transparent WebP) |
| `tools/slice_design.py` | Re-cuts `public/art/` from the design: `python tools/slice_design.py` |
| `src/components/Teaser.tsx` | Y2K "launching soon" teaser (`/soon`) |
| `src/App.tsx` | Older long landing page (`/full`) |
| `src/track.ts` | The tracking code in the browser (what gets sent, Do-Not-Track handling) |
| `shared/events.ts` | The complete list of sections/buttons that can be counted |
| `worker/index.ts` | The small server part: `/api/track` saves an event, `/api/stats` reads totals |
| `migrations/0001_events.sql` | The database table (type, target, time: nothing personal) |
| `src/components/Stats.tsx` | The `/stats` page |

To deploy for free, see **[DEPLOY.md](DEPLOY.md)**.

## Pages

- `/`: home page from your design. Counts visits, section views (hero, features, dream) and the
  Get Started / Learn More clicks (`youtube:nav`, `youtube:hero`, `youtube:learn`).
- `/soon`: Y2K "launching soon" teaser (`youtube:teaser`).
- `/full`: older long landing page (not linked from anywhere).
- `/stats`: your private numbers.

**Sharper artwork:** the art is cut from a 1024px-wide image, so on big/retina screens it is slightly soft.
Export the chrome pieces at 2× from your design tool as transparent PNG/WebP with the same names into
`public/art/` (hero-wordmark, splash-tl, splash-r, splash-l, orbit-globe, dream, icon-*) for crisp results.
