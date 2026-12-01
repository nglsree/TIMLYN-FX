import { useEffect } from "react";
import { CHANNELS } from "../config";
import { observeSections, track } from "../track";

/**
 * TIMLYN.FX home page, built from your design (design/timlyn-design.webp, 1024×1536).
 *
 * - Chrome artwork: three full-width bands cut from the design (public/art/hero|strip|lower.webp,
 *   made by tools/slice_design.py) that stack edge to edge.
 * - Text, buttons, nav and tiles are real HTML placed at the design's own pixel coordinates.
 *   `--u` = one design pixel at the current screen width, so the whole page scales like the design.
 * - Phones (< 640px): the tiles switch to a 2×2 grid and small text gets a readable minimum size.
 */

const STAR = "M0-50C3-14 14-3 50 0 14 3 3 14 0 50-3 14-14 3-50 0-14-3-3-14 0-50Z";

const FEATURES = [
  { icon: "/art/icon-fast.webp", label: "Ultra fast" },
  { icon: "/art/icon-model.webp", label: "Multi-model" },
  { icon: "/art/icon-infinite.webp", label: "Infinite possibilities" },
  { icon: "/art/icon-creators.webp", label: "Built for creators" },
];

// Twinkles laid over sparkles already in the art: design x, y (within the band), size, delay
const HERO_TWINKLES: [number, number, number, number][] = [
  [255, 95, 22, 0], [1000, 165, 40, 1.2], [795, 122, 16, 2.1], [852, 583, 22, 0.7], [70, 775, 30, 1.6],
];
const LOWER_TWINKLES: [number, number, number, number][] = [
  [962, 12, 22, 0.4], [630, 70, 26, 1.8], [908, 320, 20, 1], [82, 197, 18, 2.6], [275, 353, 12, 0.2],
];

function Star({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" className={className} style={style}>
      <path d={STAR} fill="url(#tl-chrome)" />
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

function Twinkles({ items }: { items: [number, number, number, number][] }) {
  return (
    <>
      {items.map(([x, y, s, d], i) => (
        <svg
          key={i}
          aria-hidden
          viewBox="-50 -50 100 100"
          className="tl-twinkle"
          style={{ "--x": x, "--y": y, "--s": s, animationDelay: `${d}s` } as React.CSSProperties}
        >
          <path d={STAR} fill="#fff" />
        </svg>
      ))}
    </>
  );
}

/** Tile frame with the cut corners from the design (stretches to any size, lines stay 1px). */
function TileFrame() {
  return (
    <svg aria-hidden viewBox="0 0 180 96" preserveAspectRatio="none" className="tl-tile-frame">
      <path d="M26 1H9L1 9v86" vectorEffect="non-scaling-stroke" />
      <path d="M154 1h17l8 8v66l-20 20" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Outbound YouTube link, recorded anonymously as e.g. "youtube:hero". */
function YouTubeLink({
  placement,
  className,
  children,
}: {
  placement: "nav" | "hero" | "learn";
  className: string;
  children: React.ReactNode;
}) {
  const target = `youtube:${placement}`;
  return (
    <a
      href={CHANNELS.youtube}
      target="_blank"
      rel="noopener"
      data-track={target}
      onClick={() => track("outbound", target)}
      onAuxClick={(e) => e.button === 1 && track("outbound", target)}
      className={className}
    >
      {children}
    </a>
  );
}

const maskStyle = (src: string): React.CSSProperties => ({ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` });

export default function Home() {
  useEffect(() => {
    track("pageview", "home");
    return observeSections(["hero", "features", "dream"]);
  }, []);

  return (
    <div className="tl">
      <div className="tl-col">
        {/* ── Hero band (design y 0–800) ── */}
        <section id="hero" className="tl-band tl-band-hero">
          <img src="/art/hero.webp" alt="" aria-hidden className="tl-art tl-art-hero" width={1024} height={800} />
          <span aria-hidden className="tl-glint" style={maskStyle("/art/hero.webp")} />
          <Twinkles items={HERO_TWINKLES} />

          <header className="tl-nav">
            <a href="#hero" className="tl-logo" aria-label="TIMLYN.FX home">
              <Star className="tl-logo-star" />
              <span>TIMLYN.FX</span>
            </a>
            <nav className="tl-links" aria-label="Main">
              <a href="#hero" style={{ "--x": 328 } as React.CSSProperties}>Product</a>
              <a href="#features" style={{ "--x": 432 } as React.CSSProperties}>Features</a>
              <span aria-disabled="true" title="Coming soon" style={{ "--x": 542 } as React.CSSProperties}>
                Pricing
              </span>
              <a href="#dream" style={{ "--x": 648 } as React.CSSProperties}>About</a>
            </nav>
            <YouTubeLink placement="nav" className="tl-btn-outline tl-nav-cta">
              Get started <Arrow className="tl-arrow" />
            </YouTubeLink>
          </header>

          <h1 className="sr-only">TIMLYN.FX: build, automate, evolve.</h1>
          <p className="tl-tagline">
            Build <Star className="tl-tag-star" /> Automate <Star className="tl-tag-star" /> Evolve
          </p>
          <p className="tl-sub">
            Next-gen tools. Infinite possibilities.
            <br />
            Powered by TIMLYN.FX.
          </p>
          <YouTubeLink placement="hero" className="tl-pill">
            <Star className="tl-pill-star" />
            <span>Get started</span>
            <Arrow className="tl-pill-arrow" />
          </YouTubeLink>
        </section>

        {/* ── Tile strip (design y 800–935) ── */}
        <section id="features" className="tl-band tl-band-strip">
          <img src="/art/strip.webp" alt="" aria-hidden className="tl-art tl-art-strip" width={1024} height={135} />
          <ul className="tl-tiles">
            {FEATURES.map((f) => (
              <li key={f.label}>
                <div className="tl-tile">
                  <TileFrame />
                  <img src={f.icon} alt="" aria-hidden width={80} height={80} className="tl-tile-icon" />
                </div>
                <p className="tl-tile-label">{f.label}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Lower band (design y 935–1536) ── */}
        <section id="dream" className="tl-band tl-band-lower">
          <img src="/art/lower.webp" alt="" aria-hidden className="tl-art tl-art-lower" width={1024} height={601} />
          <span aria-hidden className="tl-glint tl-glint-slow" style={maskStyle("/art/lower.webp")} />
          <Twinkles items={LOWER_TWINKLES} />

          <h2 className="sr-only">Dream it. TIMLYN it.</h2>
          <p className="tl-ideas">
            Ideas to reality,
            <br />
            powered by TIMLYN.FX.
          </p>
          <YouTubeLink placement="learn" className="tl-btn-outline tl-learn">
            Learn more <Arrow className="tl-arrow" />
          </YouTubeLink>
          <div aria-hidden className="tl-rule">
            <span />
            <Star className="tl-rule-star" />
            <span />
          </div>
        </section>
      </div>

      <footer className="tl-footer">
        Anonymous visit &amp; click counts only. No cookies, no personal data. Do Not Track respected.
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
