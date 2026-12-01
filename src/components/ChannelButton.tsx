import { CHANNELS } from "../config";
import { track } from "../track";

type Props = {
  platform: "youtube" | "instagram";
  placement: "nav" | "hero" | "join" | "footer";
  size?: "sm" | "lg";
  variant?: "solid" | "ghost";
};

const LABEL = { youtube: "Subscribe on YouTube", instagram: "Follow on Instagram" };

function Icon({ platform }: { platform: Props["platform"] }) {
  return platform === "youtube" ? (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="currentColor">
      <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15V9l5.7 3-5.7 3Z" />
    </svg>
  ) : (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** An outbound channel link. Every click is recorded anonymously as e.g. "youtube:hero". */
export default function ChannelButton({ platform, placement, size = "lg", variant = "solid" }: Props) {
  const target = `${platform}:${placement}`;
  const color =
    variant === "ghost"
      ? "border border-line text-text hover:border-text/40 hover:bg-white/5"
      : platform === "youtube"
        ? "bg-neon text-black shadow-[0_0_24px_-4px_var(--neon)] hover:brightness-110"
        : "chrome hover:brightness-105";
  const pad = size === "lg" ? "px-6 py-3.5 text-base" : "px-4 py-2 text-sm";

  return (
    <a
      href={CHANNELS[platform]}
      target="_blank"
      rel="noopener"
      data-track={target}
      onClick={() => track("outbound", target)}
      // Middle-click / "open in new tab" via mouse wheel
      onAuxClick={(e) => e.button === 1 && track("outbound", target)}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition ${pad} ${color}`}
    >
      <Icon platform={platform} />
      {size === "sm" ? (platform === "youtube" ? "Subscribe" : "Follow") : LABEL[platform]}
    </a>
  );
}
