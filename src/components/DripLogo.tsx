import { useEffect, useRef, useState } from "react";

/**
 * TIMLYN.FX logo with a living chrome drip.
 * - Letters: Michroma, slanted, heavy chrome (bright top, dark steel band, bright bottom) with a white rim.
 * - Drips: liquid chrome that melts off the bottoms of the letters (wide meniscus → thin neck → teardrop).
 *   They slowly stretch, and every few seconds a droplet falls from a tip.
 *   Positions are measured from the real letter shapes once the font has loaded, so they always sit under them.
 */

const WORD = "TIMLYN.FX";
const BASE = 30; // baseline y in the SVG
const SKEW = -14; // degrees, matches the design's italic
const FONT = { fontFamily: "Michroma, ui-sans-serif, sans-serif", fontSize: 21, letterSpacing: 0.4 };

// [letter index, position across the letter 0..1, drip length, thickness, droplet delay s]
const DRIPS: [number, number, number, number, number][] = [
  [0, 0.5, 14, 2.6, 0.4], // T
  [1, 0.5, 8, 2.2, 2.6], // I
  [2, 0.14, 19, 2.6, 1.2], // M
  [2, 0.86, 7, 2, 3.9], // M
  [3, 0.16, 11, 2.4, 5.1], // L
  [4, 0.5, 22, 2.8, 0.1], // Y
  [5, 0.84, 10, 2.2, 3.2], // N
  [6, 0.5, 13, 2.2, 4.4], // .
  [7, 0.18, 17, 2.6, 1.9], // F
  [8, 0.84, 10, 2.2, 2.9], // X
];

type Drip = { x: number; len: number; w: number; delay: number; dur: number };

/** One drip: wide where it leaves the letter, pinches to a neck, swells into a teardrop. */
function dripPath(x: number, len: number, w: number) {
  const top = BASE - 1.6;
  const ht = w * 1.7; // half-width where it melts off the letter
  const neck = w * 0.42;
  const R = w * 0.82; // bulb radius
  const yc = BASE + len; // bulb centre
  const yn = BASE + len * 0.5; // neck
  return [
    `M${x - ht} ${top}`,
    `C${x - w * 0.55} ${top + 1.4} ${x - neck} ${BASE + len * 0.2} ${x - neck} ${yn}`,
    `C${x - neck} ${BASE + len * 0.72} ${x - R} ${yc - R * 1.3} ${x - R} ${yc}`,
    `A${R} ${R} 0 0 0 ${x + R} ${yc}`,
    `C${x + R} ${yc - R * 1.3} ${x + neck} ${BASE + len * 0.72} ${x + neck} ${yn}`,
    `C${x + neck} ${BASE + len * 0.2} ${x + w * 0.55} ${top + 1.4} ${x + ht} ${top}`,
    "Z",
  ].join(" ");
}

function dropPath(x: number, y: number, r: number) {
  return `M${x} ${y - r * 2.1} C${x + r * 0.4} ${y - r * 1.2} ${x + r} ${y - r * 0.6} ${x + r} ${y}
    A${r} ${r} 0 0 1 ${x - r} ${y} C${x - r} ${y - r * 0.6} ${x - r * 0.4} ${y - r * 1.2} ${x} ${y - r * 2.1} Z`;
}

export default function DripLogo({ className = "" }: { className?: string }) {
  const textRef = useRef<SVGTextElement>(null);
  const [drips, setDrips] = useState<Drip[]>([]);

  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      const t = textRef.current;
      if (!t || !alive) return;
      setDrips(
        DRIPS.map(([i, at, len, w, delay], k) => {
          const r = t.getExtentOfChar(i);
          return { x: r.x + r.width * at, len, w, delay, dur: 4.2 + (k % 4) * 0.9 };
        }),
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <svg viewBox="0 0 206 58" className={`drip-logo ${className}`} role="img" aria-label="TIMLYN.FX">
      <defs>
        <linearGradient id="drip-chrome-text" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".34" stopColor="#f3efff" />
          <stop offset=".46" stopColor="#b7a7ea" />
          <stop offset=".52" stopColor="#21173f" />
          <stop offset=".6" stopColor="#5f4aa8" />
          <stop offset=".74" stopColor="#e6ddff" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        {/* drips shaded left→right so they read as round liquid */}
        <linearGradient id="drip-chrome-tube" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b2b73" />
          <stop offset=".28" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#d4c8ff" />
          <stop offset=".78" stopColor="#7b65c8" />
          <stop offset="1" stopColor="#2a1d57" />
        </linearGradient>
      </defs>

      {/* slanted around the baseline, so drips placed at the baseline line up with the letters */}
      <g transform={`translate(0 ${BASE}) skewX(${SKEW}) translate(0 ${-BASE})`}>
        <text
          ref={textRef}
          x="9"
          y={BASE}
          {...FONT}
          fill="url(#drip-chrome-text)"
          stroke="url(#drip-chrome-text)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {WORD}
        </text>
        <text x="9" y={BASE - 0.7} {...FONT} fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".4" aria-hidden>
          {WORD}
        </text>
      </g>

      {drips.map((d, k) => {
        const R = d.w * 0.82;
        const yc = BASE + d.len;
        return (
          <g key={k} style={{ "--dur": `${d.dur}s`, "--delay": `${d.delay}s` } as React.CSSProperties}>
            <g className="drip-stretch">
              <path d={dripPath(d.x, d.len, d.w)} fill="url(#drip-chrome-tube)" />
              {/* specular streak + glint on the bulb */}
              <path
                d={`M${d.x - d.w * 0.18} ${BASE + 1.5} L${d.x - d.w * 0.18} ${BASE + d.len * 0.55}`}
                stroke="#fff"
                strokeOpacity=".75"
                strokeWidth={d.w * 0.22}
                strokeLinecap="round"
              />
              <circle cx={d.x - R * 0.35} cy={yc - R * 0.3} r={R * 0.26} fill="#fff" />
            </g>
            <path className="drip-fall" d={dropPath(d.x, yc + R * 0.9, R * 0.62)} fill="url(#drip-chrome-tube)" />
          </g>
        );
      })}
    </svg>
  );
}
