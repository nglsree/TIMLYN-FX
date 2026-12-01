import { useEffect, useRef, useState } from "react";
import { CHANNELS } from "../config";
import { observeSections, track } from "../track";
import DripLogo from "./DripLogo";

/**
 * TIMLYN.FX home page, designed from your style (design/timlyn-design.webp):
 * black · liquid chrome · electric violet, Michroma display type, Space Mono details.
 *
 * Every chrome element is its own layer (public/art/, cut by tools/slice_design.py) so it can
 * float, tilt with the mouse and move at its own depth while you scroll.
 */

const STAR = "M0-50C3-14 14-3 50 0 14 3 3 14 0 50-3 14-14 3-50 0-14-3-3-14 0-50Z";

const STACK = ["video-use", "HyperFrames", "ffmpeg", "yt-dlp", "Remotion", "DaVinci Resolve", "CapCut", "Premiere Pro"];

const FEATURES = [
  {
    icon: "/art/icon-fast.webp",
    title: "Ultra fast",
    body: "AI handles transcripts, dead-air cuts and captions in minutes, so the time goes into the creative calls.",
  },
  {
    icon: "/art/icon-model.webp",
    title: "Multi-model",
    body: "AI editors, code-built motion and classic timelines, mixed into one workflow that fits the edit.",
  },
  {
    icon: "/art/icon-infinite.webp",
    title: "Infinite possibilities",
    body: "Motion graphics written as code: change a word and re-render instead of re-animating.",
  },
  {
    icon: "/art/icon-creators.webp",
    title: "Built for creators",
    body: "9:16 reels, hooks, captions and exports tuned for YouTube and Instagram.",
  },
];

const STEPS = [
  ["Source", "Shoot vertical. Pull b-roll and references."],
  ["Rough cut", "AI transcribes and trims the dead air."],
  ["Motion", "Titles and captions built as code."],
  ["Grade & sound", "Colour, loudness and music."],
  ["Export & post", "9:16, right bitrate, right hook."],
];

const SPARKLES: [number, number, number, boolean, number][] = [
  // left %, top %, size px, violet, delay s
  [24, 9, 14, false, 0], [97, 13, 30, true, 1.2], [77, 11, 12, false, 2.2], [83, 70, 18, false, 0.6],
  [6, 84, 22, true, 1.7], [56, 4, 10, false, 2.8], [12, 30, 10, false, 0.9], [90, 42, 12, false, 3.1],
];

/* ── small pieces ─────────────────────────────────────────── */

function Star({
  className = "",
  style,
  fill = "url(#tl-chrome)",
}: {
  className?: string;
  style?: React.CSSProperties;
  fill?: string;
}) {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" className={className} style={style}>
      <path d={STAR} fill={fill} />
    </svg>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

function YouTubeIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15V9l5.7 3-5.7 3Z" />
    </svg>
  );
}

function InstagramIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Crosshair({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={`tl-crosshair ${className}`} fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="20" cy="20" r="9" />
      <path d="M20 4v32M4 20h32" />
    </svg>
  );
}

/** Outbound channel link, recorded anonymously as e.g. "youtube:hero". */
function Outbound({
  platform,
  placement,
  className,
  children,
}: {
  platform: "youtube" | "instagram";
  placement: "nav" | "hero" | "learn" | "join" | "footer";
  className: string;
  children: React.ReactNode;
}) {
  const target = `${platform}:${placement}`;
  return (
    <a
      href={CHANNELS[platform]}
      target="_blank"
      rel="noopener"
      data-track={target}
      data-magnetic
      onClick={() => track("outbound", target)}
      onAuxClick={(e) => e.button === 1 && track("outbound", target)}
      className={className}
    >
      {children}
    </a>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="tl-eyebrow" data-reveal>
      <Star className="tl-eyebrow-star" />
      {children}
    </p>
  );
}

/* ── interactions: reveals, parallax, tilt, magnetic buttons, nav glass, timeline playhead ── */

function useMotion(root: React.RefObject<HTMLDivElement | null>, setScrolled: (v: boolean) => void) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    const cleanups: (() => void)[] = [];

    // Reveal on scroll
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    el.querySelectorAll("[data-reveal]").forEach((n) => io.observe(n));
    cleanups.push(() => io.disconnect());

    // Scroll: nav glass, parallax layers, workflow playhead
    const layers = [...el.querySelectorAll<HTMLElement>("[data-depth]")];
    const timeline = el.querySelector<HTMLElement>(".tl-timeline");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = scrollY;
        setScrolled(y > 30);
        if (!reduce) for (const l of layers) l.style.translate = `0 ${(y * Number(l.dataset.depth)).toFixed(1)}px`;
        if (timeline) {
          const r = timeline.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.3)));
          timeline.style.setProperty("--p", p.toFixed(3));
        }
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    cleanups.push(() => removeEventListener("scroll", onScroll));

    if (!reduce && fine) {
      // Hero tilts towards the mouse
      const hero = el.querySelector<HTMLElement>(".tl-hero");
      const onHero = (e: PointerEvent) => {
        if (!hero) return;
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        hero.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      };
      hero?.addEventListener("pointermove", onHero);
      cleanups.push(() => hero?.removeEventListener("pointermove", onHero));

      // Cards tilt under the cursor, with a light spot that follows it
      el.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--rx", (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2) + "deg");
          card.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2) + "deg");
          card.style.setProperty("--gx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
          card.style.setProperty("--gy", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
        };
        const leave = () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });

      // Buttons lean towards the cursor
      el.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((b) => {
        const move = (e: PointerEvent) => {
          const r = b.getBoundingClientRect();
          b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1)}px`;
        };
        const leave = () => {
          b.style.translate = "";
        };
        b.addEventListener("pointermove", move);
        b.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          b.removeEventListener("pointermove", move);
          b.removeEventListener("pointerleave", leave);
        });
      });

      // Soft violet light that follows the cursor
      const glow = el.querySelector<HTMLElement>(".tl-cursor");
      const onMove = (e: PointerEvent) => {
        if (glow) glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      };
      addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => removeEventListener("pointermove", onMove));
    }

    return () => cleanups.forEach((c) => c());
  }, [root, setScrolled]);
}

/* ── page ─────────────────────────────────────────────────── */

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useMotion(root, setScrolled);

  useEffect(() => {
    track("pageview", "home");
    return observeSections(["hero", "tools", "features", "workflow", "dream", "join"]);
  }, []);

  const closeMenu = () => setMenu(false);

  return (
    <div className="tl" ref={root}>
      <div aria-hidden className="tl-grain" />
      <div aria-hidden className="tl-cursor" />

      {/* ── Nav ── */}
      <header className={`tl-nav ${scrolled ? "is-scrolled" : ""} ${menu ? "is-open" : ""}`}>
        <div className="tl-nav-inner">
          <a href="#hero" className="tl-logo" aria-label="TIMLYN.FX home" onClick={closeMenu}>
            <Star className="tl-logo-star" />
            <span>TIMLYN.FX</span>
          </a>
          <nav className="tl-links" aria-label="Main">
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#workflow" onClick={closeMenu}>Workflow</a>
            <a href="#tools" onClick={closeMenu}>Stack</a>
            <a href="#join" onClick={closeMenu}>Join</a>
          </nav>
          <Outbound platform="youtube" placement="nav" className="tl-btn-ghost tl-btn-sm tl-nav-cta">
            Get started <Arrow className="tl-arrow" />
          </Outbound>
          <button className="tl-burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <span />
            <span />
          </button>
        </div>
      </header>

      <main>
        {/* ── Hero ── */}
        <section id="hero" className="tl-hero">
          <div aria-hidden className="tl-floor">
            <div className="tl-floor-plane" />
          </div>
          {SPARKLES.map(([x, y, s, v, d], i) => (
            <Star
              key={i}
              className="tl-sparkle"
              fill={v ? "#b18cff" : "#fff"}
              style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s`, color: v ? "#a46bff" : "#fff" }}
            />
          ))}
          <img src="/art/splash-tl.webp" alt="" aria-hidden className="tl-layer tl-splash-tl" data-depth="0.25" />
          <img src="/art/splash-r.webp" alt="" aria-hidden className="tl-layer tl-splash-r" data-depth="-0.12" />
          <img src="/art/swoosh-l.webp" alt="" aria-hidden className="tl-layer tl-swoosh-l" data-depth="0.18" />
          <Crosshair className="tl-cross-1" />

          <div className="tl-hero-inner">
            <h1 className="sr-only">TIMLYN.FX: next-gen video editing. Build, automate, evolve.</h1>
            <div className="tl-wordmark" data-depth="0.08">
              <div className="tl-wordmark-tilt">
                <img src="/art/wordmark.webp" alt="" aria-hidden width={972} height={512} />
                <span
                  aria-hidden
                  className="tl-glint"
                  style={{ maskImage: "url(/art/wordmark.webp)", WebkitMaskImage: "url(/art/wordmark.webp)" }}
                />
              </div>
            </div>

            <p className="tl-tagline tl-intro" style={{ "--i": 1 } as React.CSSProperties}>
              Build <Star className="tl-tag-star" /> Automate <Star className="tl-tag-star" /> Evolve
            </p>
            <p className="tl-sub tl-intro" style={{ "--i": 2 } as React.CSSProperties}>
              Next-gen video editing tools and workflows.
              <br />
              Infinite possibilities. Powered by TIMLYN.FX.
            </p>

            <div className="tl-cta-row tl-intro" style={{ "--i": 3 } as React.CSSProperties}>
              <div className="tl-pill-wrap">
                <svg aria-hidden viewBox="0 0 400 120" className="tl-pill-ring">
                  <defs>
                    <linearGradient id="tl-ring" x1="0" x2="1">
                      <stop offset="0" stopColor="#8b5cf6" stopOpacity="0" />
                      <stop offset=".3" stopColor="#d9ccff" />
                      <stop offset=".6" stopColor="#ffffff" />
                      <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <ellipse cx="200" cy="60" rx="194" ry="40" transform="rotate(-5 200 60)" fill="none" stroke="url(#tl-ring)" strokeWidth="1.6" />
                  <ellipse
                    className="tl-ring-glint"
                    cx="200"
                    cy="60"
                    rx="194"
                    ry="40"
                    transform="rotate(-5 200 60)"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.5"
                    pathLength="100"
                    strokeDasharray="6 94"
                    strokeLinecap="round"
                  />
                </svg>
                <Outbound platform="youtube" placement="hero" className="tl-pill">
                  <Star className="tl-pill-star" />
                  <span>Get started</span>
                  <Arrow className="tl-pill-arrow" />
                </Outbound>
              </div>
              <a href="#workflow" className="tl-btn-text">
                See the workflow <Arrow className="tl-arrow tl-arrow-down" />
              </a>
            </div>
          </div>

          <a href="#tools" aria-label="Scroll down" className="tl-scroll">
            <span />
          </a>
        </section>

        {/* ── Stack marquee ── */}
        <section id="tools" className="tl-stack" aria-label="Tools in the stack">
          {[0, 1].map((row) => (
            <div key={row} className={`tl-marquee ${row ? "tl-marquee-rev" : ""}`} aria-hidden={row === 1}>
              {[0, 1].map((k) => (
                <div key={k} className="tl-marquee-track" aria-hidden={k === 1}>
                  {(row ? [...STACK].reverse() : STACK).map((t) => (
                    <span key={t} className="tl-marquee-item">
                      {t}
                      <Star className="tl-marquee-star" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </section>

        {/* ── Features ── */}
        <section id="features" className="tl-section">
          <div className="tl-container">
            <Eyebrow>Why TIMLYN.FX</Eyebrow>
            <h2 className="tl-h2" data-reveal>
              Edit faster.
              <br />
              <span className="tl-h2-violet">Create without limits.</span>
            </h2>
            <ul className="tl-cards">
              {FEATURES.map((f, i) => (
                <li key={f.title} className="tl-card" data-tilt data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <div className="tl-card-inner">
                    <span className="tl-card-num">0{i + 1}</span>
                    <img src={f.icon} alt="" aria-hidden width={80} height={80} className="tl-card-icon" />
                    <h3 className="tl-card-title">{f.title}</h3>
                    <p className="tl-card-body">{f.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Workflow as an edit timeline ── */}
        <section id="workflow" className="tl-section">
          <div className="tl-container">
            <Eyebrow>The workflow</Eyebrow>
            <h2 className="tl-h2" data-reveal>
              From raw clip
              <br />
              <span className="tl-h2-violet">to posted reel.</span>
            </h2>

            <div className="tl-timeline" data-reveal>
              <div className="tl-tl-bar">
                <span className="tl-dot" />
                <span className="tl-dot" />
                <span className="tl-dot" />
                <span className="tl-tl-file">reel_final_v3.mp4 · 1080×1920</span>
              </div>
              <div aria-hidden className="tl-ruler">
                {["00:00", "00:06", "00:12", "00:18", "00:24", "00:30"].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <ol className="tl-clips">
                {STEPS.map(([title, body], i) => (
                  <li key={title} className="tl-clip" style={{ "--i": i } as React.CSSProperties}>
                    <span className="tl-clip-num">0{i + 1}</span>
                    <h3 className="tl-clip-title">{title}</h3>
                    <p className="tl-clip-body">{body}</p>
                  </li>
                ))}
              </ol>
              <div aria-hidden className="tl-wave">
                {Array.from({ length: 64 }, (_, i) => (
                  <span key={i} style={{ height: `${18 + Math.abs(Math.sin(i * 0.7) * 60 + Math.sin(i * 2.3) * 20)}%` }} />
                ))}
              </div>
              <div aria-hidden className="tl-playhead">
                <span />
              </div>
            </div>
          </div>
        </section>

        {/* ── Dream it. TIMLYN it. ── */}
        <section id="dream" className="tl-dream">
          <img src="/art/globe.webp" alt="" aria-hidden className="tl-layer tl-globe" data-depth="-0.1" />
          <img src="/art/swoosh-bl.webp" alt="" aria-hidden className="tl-layer tl-swoosh-dream" data-depth="0.05" />
          <div className="tl-container tl-dream-inner">
            <h2 className="sr-only">Dream it. TIMLYN it.</h2>
            <div className="tl-dream-art" data-reveal>
              <img src="/art/dream.webp" alt="" aria-hidden width={918} height={342} />
              <span
                aria-hidden
                className="tl-glint tl-glint-slow"
                style={{ maskImage: "url(/art/dream.webp)", WebkitMaskImage: "url(/art/dream.webp)" }}
              />
            </div>
            <p className="tl-ideas" data-reveal>
              Ideas to reality,
              <br />
              powered by TIMLYN.FX.
            </p>
            <div className="tl-dream-row" data-reveal>
              <Outbound platform="youtube" placement="learn" className="tl-btn-ghost">
                Learn more <Arrow className="tl-arrow" />
              </Outbound>
              <div aria-hidden className="tl-rule">
                <span />
                <Star className="tl-rule-star" />
                <span />
              </div>
            </div>
          </div>
        </section>

        {/* ── Join ── */}
        <section id="join" className="tl-section">
          <div className="tl-container">
            <div className="tl-join" data-reveal>
              <div aria-hidden className="tl-join-glow" />
              <DripLogo className="tl-join-logo" />
              <Eyebrow>Join the lab</Eyebrow>
              <h2 className="tl-h2 tl-join-h2">
                Learn it <span className="tl-h2-violet">as I build it.</span>
              </h2>
              <p className="tl-join-text">
                Breakdowns, before-and-after edits and copy-paste workflows, shared as I learn them. Free, no sign-up
                form: follow where you already watch.
              </p>
              <div className="tl-join-buttons">
                <Outbound platform="youtube" placement="join" className="tl-pill tl-pill-static">
                  <YouTubeIcon className="tl-pill-star" />
                  <span>Subscribe on YouTube</span>
                </Outbound>
                <Outbound platform="instagram" placement="join" className="tl-btn-ghost">
                  <InstagramIcon className="tl-arrow" /> Follow on Instagram
                </Outbound>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="tl-footer">
        <div className="tl-container tl-footer-inner">
          <div>
            <a href="#hero" className="tl-logo" aria-label="TIMLYN.FX home">
              <Star className="tl-logo-star" />
              <span>TIMLYN.FX</span>
            </a>
            <p className="tl-footer-tag">Build ✦ Automate ✦ Evolve</p>
          </div>
          <nav className="tl-footer-links" aria-label="Footer">
            <a href="#features">Features</a>
            <a href="#workflow">Workflow</a>
            <a href="#tools">Stack</a>
            <a href="#join">Join</a>
          </nav>
          <div className="tl-footer-social">
            <Outbound platform="youtube" placement="footer" className="tl-social">
              <YouTubeIcon className="tl-social-icon" />
              <span className="sr-only">YouTube</span>
            </Outbound>
            <Outbound platform="instagram" placement="footer" className="tl-social">
              <InstagramIcon className="tl-social-icon" />
              <span className="sr-only">Instagram</span>
            </Outbound>
          </div>
        </div>
        <div className="tl-container tl-footer-base">
          <span>© 2026 TIMLYN.FX</span>
          <span>Anonymous visit &amp; click counts only. No cookies, no personal data. Do Not Track respected.</span>
        </div>
      </footer>

      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="tl-chrome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".45" stopColor="#d6cfee" />
            <stop offset=".52" stopColor="#5d5477" />
            <stop offset=".7" stopColor="#f3efff" />
            <stop offset="1" stopColor="#a497c8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
