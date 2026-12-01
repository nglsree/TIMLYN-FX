# Deploying TIMLYN.FX for free

Same method as SAKURA: **push to GitHub → Cloudflare builds and deploys automatically.**
Everything below fits in Cloudflare's free plan (Workers: 100,000 requests/day; D1 database: 100,000 writes/day, 5 GB).

> **On this computer, type `npx.cmd` instead of `npx` in PowerShell.** Windows blocks the plain `npx` script here
> (script running is disabled), and `npx.cmd` runs the same tool without changing that security setting.

> Steps 2, 4 and 5 change things in your Cloudflare and GitHub accounts. Do them yourself, or ask Claude to walk you through them one at a time.

---

## 1. Put in your real links

Open `src/config.ts` and replace the two placeholder URLs:

```ts
youtube: "https://www.youtube.com/@YOUR-CHANNEL?sub_confirmation=1",  // ?sub_confirmation=1 opens the Subscribe pop-up
instagram: "https://www.instagram.com/YOUR-HANDLE/",
```

## 2. Create the click-counting database (one time)

In PowerShell, inside the project folder (`Desktop/RYZE-AI`):

```powershell
npx.cmd wrangler login
```

```powershell
npx.cmd wrangler d1 create timlyn-events
```

It prints a `database_id`. Paste it into `wrangler.jsonc`, replacing `00000000-0000-0000-0000-000000000000`.
Then create the table in that database:

```powershell
npm run db:remote
```

## 3. Put it on GitHub

Create a new **private** repo on GitHub (for example `TIMLYN-FX`), then:

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "TIMLYN.FX experiment landing page"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/nglsree/TIMLYN-FX.git
```

```powershell
git push -u origin main
```

(`.dev.vars`, the local database and `node_modules` are ignored by git, so no secrets get pushed.)

## 4. Connect Cloudflare (same as SAKURA)

Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick `TIMLYN-FX`.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

After the first deploy you get a URL like `timlyn-fx.<your-subdomain>.workers.dev`. From now on every `git push` redeploys.

**Set your private stats key:** Worker → **Settings → Variables and Secrets → Add** →
type **Secret**, name `STATS_KEY`, value = a long password only you know. Then open
`https://timlyn-fx.<your-subdomain>.workers.dev/stats` and enter it.

## 5. Turn on visit analytics (optional, free, cookieless)

Cloudflare dashboard → **Analytics & Logs → Web Analytics → Add a site** → enter your workers.dev hostname → copy the token.
In `index.html`, paste the token into the commented-out `<script ... data-cf-beacon>` line and remove the `<!--` `-->` around it. Commit and push.

This gives you a second, independent count of visits plus countries, devices and referrers, all without cookies.

## 6. Don't count yourself

Open your live page once as `…/?notrack` on each of your own devices/browsers. Your visits and clicks
won't be counted from then on (`?track` turns counting back on). The footer says "Counting is off for you" when it's active.

---

## Reading the numbers honestly

- **Visits**: page loads by real browsers (bots are filtered out, and Do-Not-Track/GPC browsers aren't counted, so this is a slight *under*-count).
- **Section views**: how many visits scrolled to each section. A drop-off shows where people lose interest.
- **Channel link clicks**: clicks on the YouTube/Instagram buttons, split by button. This is your brand-promo signal.
- **Click-through rate** = clicks ÷ visits.
- A click ≠ a new subscriber. Compare with the subscriber/follower growth in YouTube Studio / Instagram Insights over the same days.
