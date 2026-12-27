"use client";

import { useState } from "react";
import { NabeehFace, type NabeehState } from "./nabeeh-face";
type AvatarTone = "muted" | "accent";
type AvatarPresence = "online" | "busy" | "away" | "offline";

const tones: Record<AvatarTone, string> = {
  muted: "border border-hairline bg-canvas text-text",
  accent: "bg-accent text-accent-ink",
};

// The spec's presence colours (§6.8), with the card-coloured halo (§2).
const presences: Record<AvatarPresence, string> = {
  online: "bg-success",
  busy: "bg-danger-fill",
  away: "bg-warning",
  offline: "bg-text-disabled",
};

type AvatarProps = {
  /** A person's initials. Not needed for `nabeeh`. */
  initials?: string;
  /**
   * `nabeeh`: Nabeeh (نبيه), the AI inside Markyos, as the character from
   * the designer's kit (9 Dec 2026; it replaced the ن mark of 7 Dec).
   * Everywhere the AI speaks; never for a person, and never on anything a
   * studio's client sees (reports, forms, handed-off sites).
   */
  variant?: "person" | "nabeeh";
  /** Nabeeh's expression (`nabeeh` only); see NabeehFace. */
  state?: NabeehState;
  /** Nabeeh doesn't blink (`nabeeh` only): beside older messages. */
  still?: boolean;
  /** Nabeeh rises into its tile when it first shows (`nabeeh` only). Off by
   * default: nothing animates on first load (MARKYOS_UI §13). */
  appear?: boolean;
  /** The accessible name when the avatar stands alone ("Nabeeh" / «نبيه»); left out, it's decorative. */
  label?: string;
  /** A photo; the initials show while it loads or if it fails. */
  src?: string | null;
  /** Diameter in pixels; the initials scale with it. Default 30. */
  size?: number;
  tone?: AvatarTone;
  /** A presence dot on the bottom end edge. */
  presence?: AvatarPresence;
  /** Names the presence for screen readers, e.g. "Online". */
  presenceLabel?: string;
  className?: string;
};

/**
 * The photo fades in once it has loaded, over the tinted circle, rather than
 * popping in line by line. An image already in the cache is shown at once.
 */
const AvatarImage = ({ src }: { src: string }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote avatars of any size; no layout shift to save
    <img
      src={src}
      alt=""
      ref={(img) => {
        if (img?.complete && img.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
      onLoad={() => setLoaded(true)}
      className={`size-full object-cover transition-opacity duration-base ${loaded ? "opacity-100" : "opacity-0"}`}
    />
  );
};

/** A person: their photo, or their initials on a tinted circle, with optional presence. Or Nabeeh's face. */
const Avatar = ({ initials = "", src, size = 30, tone = "muted", presence, presenceLabel, variant = "person", label, state, still, appear = false, className = "" }: AvatarProps) => {
  if (variant === "nabeeh") {
    return <NabeehFace state={state} size={size} label={label} still={still} appear={appear} className={`shrink-0 ${className}`} />;
  }
  return (
  <span className={`relative inline-grid shrink-0 ${className}`} style={{ width: size, height: size }}>
    <span
      className={`grid place-items-center overflow-hidden rounded-full font-semibold ${tones[tone]}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.44)) }}
    >
      {src ? (
        <AvatarImage src={src} />
      ) : (
        initials
      )}
    </span>
    {presence && (
      <span
        role={presenceLabel ? "img" : undefined}
        aria-label={presenceLabel}
        aria-hidden={presenceLabel ? undefined : true}
        className={`absolute bottom-0 end-0 size-2.5 rounded-full shadow-ring-status ${presences[presence]}`}
      />
    )}
  </span>
  );
};

export { Avatar };
export type { AvatarPresence, AvatarProps, AvatarTone };
