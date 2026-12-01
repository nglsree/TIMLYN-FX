import { useEffect } from "react";
import { SECTIONS } from "../shared/events";
import ChannelButton from "./components/ChannelButton";
import { BRAND } from "./config";
import { observeSections, track, trackingEnabled } from "./track";

const TOOLS = [
  {
    tag: "AI editing",
    name: "Edit by conversation",
    tool: "video-use",
    body: "Describe the cut in plain words. The AI transcribes, trims the filler, grades colour and burns in subtitles. You direct, it does the clicking.",
  },
  {
    tag: "Code-built motion",
    name: "Motion graphics as code",
    tool: "HyperFrames",
    body: "Titles, kinetic type and overlays written like a web page, then rendered frame by frame. Change a word and re-render instead of re-animating.",
  },
  {
    tag: "Command line",
    name: "One-line power edits",
    tool: "ffmpeg",
    body: "Crop to 9:16, fix loudness, convert and batch-export dozens of clips with one command. Fast and free, and it never crashes on export.",
    code: 'ffmpeg -i in.mp4 -vf "crop=ih*9/16:ih,scale=1080:1920" -af loudnorm out.mp4',
  },
  {
    tag: "Sourcing",
    name: "Collect & study references",
    tool: "yt-dlp",
    body: "Save your own uploads and footage you have the rights to, then study pacing, hooks and cuts frame by frame.",
  },
  {
    tag: "Style templates",
    name: "Reverse-engineer a style",
    tool: "Style library",
    body: "Break a reel down into its rules (cut rhythm, caption style, colour) and turn them into a reusable template you can drop new clips into.",
  },
  {
    tag: "Timeline editing",
    name: "The classic way",
    tool: "CapCut · Resolve · Premiere",
    body: "Drag-and-drop editors are still the best place to learn the basics. I compare where each one wins and where code or AI is faster.",
  },
];

const STEPS = [
  ["Capture & source", "Shoot vertical, gather b-roll and references."],
  ["Rough cut", "Let AI transcribe and cut the dead air first."],
  ["Motion & captions", "Add titles and animated captions as code."],
  ["Grade & sound", "Colour, loudness, music. Make it feel finished."],
  ["Export & post", "9:16, right bitrate, right hook. Ship it."],
];

const PERKS = [
  ["Tool breakdowns", "What each tool is actually good at, shown on real edits."],
  ["Before / after edits", "The same raw clip edited different ways, side by side."],
  ["Copy-paste commands", "The ffmpeg and workflow snippets I use, explained in plain English."],
  ["Honest mistakes", "What didn't work and why, so you skip the same detours."],
];

function Section({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl scroll-mt-20 px-5 sm:px-8 ${className}`}>
      {children}
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 font-mono text-xs tracking-[0.2em] text-mint uppercase">{children}</p>;
}

function Timeline() {
  const clips = [18, 9, 14, 22, 11, 16, 10];
  return (
    <div aria-hidden className="chrome-edge relative mt-12 rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-muted">
        <span>reel_final_v3.mp4</span>
        <span>1080×1920 · 00:00:30</span>
      </div>
      {[0, 1, 2].map((row) => (
        <div key={row} className="mb-2 flex gap-1.5 last:mb-0">
          {clips.map((w, i) => (
            <div
              key={i}
              style={{ flexGrow: row === 1 ? clips[(i + 3) % clips.length] : w }}
              className={`h-7 rounded-md sm:h-9 ${
                row === 0
                  ? "bg-neon/70"
                  : row === 1
                    ? i % 2
                      ? "chrome opacity-80"
                      : "bg-transparent"
                    : "bg-white/10"
              }`}
            />
          ))}
        </div>
      ))}
      <div className="playhead absolute top-9 bottom-3 w-0.5 bg-mint shadow-[0_0_12px_var(--mint)]" />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    track("pageview", "full");
    return observeSections(SECTIONS);
  }, []);

  return (
    <div className="min-h-dvh overflow-x-clip">
      {/* Nav */}
      <header className="sticky top-0 z-20 border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
          <a href="#hero" className="text-xl">
            <span className="liquid-chrome liquid-sm">TIMLYN</span><span className="liquid-green liquid-sm">.FX</span>
          </a>
          <nav className="flex items-center gap-5 text-sm text-muted">
            <a href="#tools" className="hidden hover:text-text sm:inline">Tools</a>
            <a href="#workflow" className="hidden hover:text-text sm:inline">Workflow</a>
            <a href="#perks" className="hidden hover:text-text sm:inline">What you get</a>
            <ChannelButton platform="youtube" placement="nav" size="sm" />
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <Section id="hero" className="relative pt-16 pb-20 sm:pt-24">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-32 left-1/2 -z-10 size-[42rem] -translate-x-1/2 rounded-full bg-neon/15 blur-3xl"
          />
          <Eyebrow>Learning in public · Short-form video</Eyebrow>
          <h1 className="max-w-4xl font-display text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
            <span className="liquid-chrome liquid-flow">Every way to edit a reel,</span> <span className="liquid-green liquid-flow">learned out loud.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl">{BRAND.tagline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ChannelButton platform="youtube" placement="hero" />
            <ChannelButton platform="instagram" placement="hero" />
          </div>
          <Timeline />
        </Section>

        {/* Tools */}
        <Section id="tools" className="py-20">
          <Eyebrow>The toolbox</Eyebrow>
          <h2 className="liquid-chrome max-w-3xl text-3xl leading-tight sm:text-5xl">Six ways to edit a video</h2>
          <p className="mt-4 max-w-2xl text-muted">
            From drag-and-drop timelines to AI you talk to and edits written as code. Here's what I'm learning and
            sharing.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((t) => (
              <article
                key={t.name}
                className="flex min-w-0 flex-col chrome-edge rounded-2xl p-6 transition hover:-translate-y-0.5"
              >
                <span className="font-mono text-[11px] tracking-widest text-neon uppercase">{t.tag}</span>
                <h3 className="mt-3 text-xl font-bold">{t.name}</h3>
                <p className="mt-1 font-mono text-sm text-mint">{t.tool}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{t.body}</p>
                {t.code && (
                  <pre className="mt-4 overflow-x-auto rounded-lg bg-black/50 p-3 font-mono text-[11px] text-text/80">
                    <code>{t.code}</code>
                  </pre>
                )}
              </article>
            ))}
          </div>
        </Section>

        {/* Workflow */}
        <Section id="workflow" className="py-20">
          <Eyebrow>The workflow</Eyebrow>
          <h2 className="liquid-chrome max-w-3xl text-3xl leading-tight sm:text-5xl">From raw clip to posted reel</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="chrome-edge relative rounded-2xl p-5">
                <span className="liquid-green text-3xl">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-bold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* Perks */}
        <Section id="perks" className="py-20">
          <Eyebrow>What subscribers get</Eyebrow>
          <h2 className="liquid-chrome max-w-3xl text-3xl leading-tight sm:text-5xl">Learn it with me, not after me</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {PERKS.map(([title, body]) => (
              <li key={title} className="chrome-edge flex gap-4 rounded-2xl p-6">
                <span aria-hidden className="mt-1 size-2.5 shrink-0 rounded-full bg-neon shadow-[0_0_10px_var(--neon)]" />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* Final CTA */}
        <Section id="join" className="py-20">
          <div className="relative overflow-hidden rounded-3xl border border-neon/30 bg-gradient-to-br from-neon/20 via-panel to-black p-8 text-center sm:p-14">
            <h2 className="font-display text-3xl leading-tight sm:text-5xl">
              <span className="liquid-chrome">Ready to</span>{" "}
              <span className="liquid-green">edit</span> <span className="liquid-chrome">with me?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Free, no sign-up form. Just follow along on the platform you already use.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ChannelButton platform="youtube" placement="join" />
              <ChannelButton platform="instagram" placement="join" />
            </div>
          </div>
        </Section>
      </main>

      <footer className="mt-10 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted sm:px-8 md:flex-row md:justify-between">
          <div>
            <p className="text-xl">
              <span className="liquid-chrome liquid-sm">TIMLYN</span><span className="liquid-green liquid-sm">.FX</span>
            </p>
            <div className="mt-3 flex gap-4">
              <ChannelButton platform="youtube" placement="footer" size="sm" variant="ghost" />
              <ChannelButton platform="instagram" placement="footer" size="sm" variant="ghost" />
            </div>
          </div>
          <p id="privacy" className="max-w-md text-xs leading-relaxed">
            <strong className="text-text">Privacy:</strong> this page counts visits, which sections get viewed and which
            channel links get clicked, anonymously. No cookies, no IP addresses, no personal data stored, no ad trackers.
            If your browser sends Do Not Track or Global Privacy Control, nothing is counted.
            {!trackingEnabled && <span className="text-mint"> (Counting is off for you right now.)</span>}
          </p>
        </div>
      </footer>
    </div>
  );
}
