import { useEffect } from "react";
import { CHANNELS } from "../config";
import { track } from "../track";

/**
 * "Launching soon" Y2K chrome showpiece.
 * Everything is drawn with SVG + CSS (no images): a spinning holographic CD, chrome orbit rings,
 * chrome 4-point stars, tribal chrome spikes, a scrolling LCD strip and a "channel loading" YouTube button.
 */

// 4-point Y2K sparkle, centred on 0,0, radius 50
const STAR = "M0-50C3-14 14-3 50 0 14 3 3 14 0 50-3 14-14 3-50 0-14-3-3-14 0-50Z";
// One tribal spike (left side). The right side is the same shape mirrored.
const SPIKE =
  "M118 150C88 146 62 128 48 96 60 112 74 120 90 121 66 100 58 70 66 30 70 72 86 100 112 116 96 92 98 60 116 34 112 72 118 104 140 126 128 136 124 144 118 150Z";

const SPARKLES: [number, number, number, number][] = [
  // left %, top %, size px, delay s
  [8, 12, 14, 0], [22, 6, 9, 1.2], [84, 9, 16, 0.6], [93, 30, 10, 2.1], [5, 44, 11, 1.7],
  [14, 78, 15, 0.3], [30, 90, 9, 2.6], [70, 88, 12, 1.1], [90, 70, 15, 2.9], [60, 4, 8, 3.3],
  [40, 15, 7, 0.9], [96, 52, 8, 1.5], [3, 92, 9, 3.6], [52, 95, 7, 2.2],
];

function ChromeDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="y2k-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".22" stopColor="#e7ecef" />
          <stop offset=".42" stopColor="#8b949b" />
          <stop offset=".5" stopColor="#15191b" />
          <stop offset=".58" stopColor="#7d8a86" />
          <stop offset=".66" stopColor="#c8ffe0" />
          <stop offset=".8" stopColor="#ffffff" />
          <stop offset="1" stopColor="#7b848b" />
        </linearGradient>
        <linearGradient id="y2k-chrome-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d666c" />
          <stop offset=".3" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#9aa4ab" />
          <stop offset=".7" stopColor="#ffffff" />
          <stop offset="1" stopColor="#5d666c" />
        </linearGradient>
        <filter id="y2k-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Chrome orbit ring, tilted. Used for the back half (behind the CD) and the front half. */}
        {/* ellipses written as paths so stars can travel along them (animateMotion needs a path) */}
        <path id="y2k-orbit-a" d="M8 300a292 74 0 1 0 584 0a292 74 0 1 0-584 0" />
        <path id="y2k-orbit-b" d="M38 300a262 54 0 1 0 524 0a262 54 0 1 0-524 0" />
        <clipPath id="y2k-front-half" clipPathUnits="userSpaceOnUse">
          <rect x="0" y="300" width="600" height="300" />
        </clipPath>
      </defs>
    </svg>
  );
}

function Orbits({ layer }: { layer: "back" | "front" }) {
  const clip = layer === "front" ? "url(#y2k-front-half)" : undefined;
  return (
    <svg aria-hidden viewBox="0 0 600 600" className={`y2k-orbits ${layer === "front" ? "z-30" : "z-10"}`}>
      <g transform="rotate(-16 300 300)">
        <use href="#y2k-orbit-a" clipPath={clip} fill="none" stroke="url(#y2k-chrome-h)" strokeWidth="9" />
        <use href="#y2k-orbit-a" clipPath={clip} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
        {layer === "front" && (
          <g filter="url(#y2k-glow)">
            <path d={STAR} transform="scale(.32)" fill="url(#y2k-chrome)">
              <animateMotion dur="9s" repeatCount="indefinite" rotate="0">
                <mpath href="#y2k-orbit-a" />
              </animateMotion>
            </path>
          </g>
        )}
      </g>
      <g transform="rotate(22 300 300)">
        <use href="#y2k-orbit-b" clipPath={clip} fill="none" stroke="url(#y2k-chrome-h)" strokeWidth="4" opacity=".85" />
        {layer === "front" && (
          <circle r="6" fill="#1fe36b" filter="url(#y2k-glow)">
            <animateMotion dur="6s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear">
              <mpath href="#y2k-orbit-b" />
            </animateMotion>
          </circle>
        )}
      </g>
    </svg>
  );
}

function Disc() {
  return (
    <div aria-hidden className="y2k-disc-wrap">
      <div className="y2k-disc">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
          <path id="y2k-disc-text" d="M100 100m-62 0a62 62 0 1 1 124 0a62 62 0 1 1-124 0" fill="none" />
          <text fontSize="9" letterSpacing="3.2" fill="rgb(10 20 14 / .55)" fontFamily="ui-monospace, monospace">
            <textPath href="#y2k-disc-text">TIMLYN.FX ✦ LAUNCHING SOON ✦ VIDEO EDITING LAB ✦ VOL.01 ✦</textPath>
          </text>
        </svg>
      </div>
      {/* Glare stays still while the disc spins, which is what sells the shine */}
      <div className="y2k-disc-glare" />
    </div>
  );
}

export default function Teaser() {
  useEffect(() => {
    track("pageview", "soon");
  }, []);

  const onYouTube = () => track("outbound", "youtube:teaser");

  return (
    <main className="y2k relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10">
      <ChromeDefs />
      <h1 className="sr-only">TIMLYN.FX: launching soon. Subscribe on YouTube.</h1>

      {/* Twinkling background sparkles */}
      {SPARKLES.map(([x, y, s, d], i) => (
        <svg
          key={i}
          aria-hidden
          viewBox="-50 -50 100 100"
          className="y2k-twinkle absolute"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}
        >
          <path d={STAR} fill="#e9fff2" />
        </svg>
      ))}

      {/* ── The showpiece ─────────────────────────── */}
      <div className="y2k-stage relative">
        {/* tribal spikes */}
        <svg aria-hidden viewBox="0 0 150 300" className="y2k-spike y2k-spike-l">
          <path d={SPIKE} fill="url(#y2k-chrome)" />
          <path d={SPIKE} transform="translate(0 300) scale(1 -1)" fill="url(#y2k-chrome)" />
        </svg>
        <svg aria-hidden viewBox="0 0 150 300" className="y2k-spike y2k-spike-r">
          <path d={SPIKE} fill="url(#y2k-chrome)" />
          <path d={SPIKE} transform="translate(0 300) scale(1 -1)" fill="url(#y2k-chrome)" />
        </svg>

        <Orbits layer="back" />
        <Disc />
        <Orbits layer="front" />

        {/* big chrome star with a glint */}
        <svg aria-hidden viewBox="-60 -60 120 120" className="y2k-bigstar">
          <path d={STAR} fill="url(#y2k-chrome)" stroke="#fff" strokeWidth="1.2" />
          <path d={STAR} transform="scale(.42)" fill="#fff" opacity=".9" />
        </svg>
        <svg aria-hidden viewBox="-60 -60 120 120" className="y2k-smallstar">
          <path d={STAR} fill="url(#y2k-chrome)" stroke="#fff" strokeWidth="1.5" />
        </svg>

        {/* wordmark */}
        <p className="y2k-word">
          <span className="liquid-chrome">TIMLYN</span>
          <span className="liquid-green">.FX</span>
        </p>
      </div>

      {/* LCD strip */}
      <div className="y2k-lcd relative z-40 mt-2" aria-label="Launching soon">
        <div className="y2k-marquee" aria-hidden>
          {[0, 1].map((k) => (
            <span key={k}>
              ▶ LAUNCHING SOON ✦ TIMLYN.FX ✦ EVERY WAY TO EDIT A REEL ✦ AI · CODE · FFMPEG · TIMELINES ✦ STAY TUNED&nbsp;
            </span>
          ))}
        </div>
      </div>

      <p className="y2k-iri mt-6 font-mono text-xs tracking-[0.5em] uppercase sm:text-sm">launching soon</p>

      {/* YouTube "loading" button */}
      <a
        href={CHANNELS.youtube}
        target="_blank"
        rel="noopener"
        data-track="youtube:teaser"
        onClick={onYouTube}
        onAuxClick={(e) => e.button === 1 && onYouTube()}
        className="y2k-yt chrome relative z-40 mt-5 flex w-[min(88vw,360px)] flex-col items-center gap-2 rounded-[22px] px-6 pt-3.5 pb-3 font-semibold"
      >
        <span className="flex items-center gap-2 text-[15px] tracking-wide">
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
            <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15V9l5.7 3-5.7 3Z" />
          </svg>
          SUBSCRIBE ON YOUTUBE
        </span>
        <span aria-hidden className="y2k-loadbar">
          <span />
        </span>
        <span aria-hidden className="font-mono text-[10px] tracking-[0.3em] text-black/60">
          CHANNEL LOADING<span className="y2k-dots" />
        </span>
      </a>

      <footer className="relative z-40 mt-10 text-center">
        <p className="y2k-iri font-display text-sm tracking-[0.2em]">TIMLYN.FX \ 2026</p>
        <p className="mt-2 max-w-xs text-[10px] leading-relaxed text-white/40">
          Anonymous visit &amp; click counts only. No cookies, no personal data. Do Not Track respected.
        </p>
      </footer>
    </main>
  );
}
