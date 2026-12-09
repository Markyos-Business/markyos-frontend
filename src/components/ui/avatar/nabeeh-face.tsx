"use client";

import { useEffect, useId, useState } from "react";
import { DURATION } from "@/lib/motion";

/**
 * Nabeeh's expressions (designer's kit, 1 Dec 2026). What each is for:
 * resting: nothing happening · listening: the person is typing ·
 * thinking: a request is running · asking: Nabeeh asked a question ·
 * pleased: a draft accepted, a task done well (about 2s, never looped) ·
 * flagging: a contradiction or open risk was found (also say it in words).
 */
type NabeehState = "resting" | "listening" | "thinking" | "asking" | "pleased" | "flagging";

const NABEEH_STATES: readonly NabeehState[] = ["resting", "listening", "thinking", "asking", "pleased", "flagging"];

/** Spoken names per state, for a face that stands alone. */
const NABEEH_LABELS: Record<"en" | "ar", Record<NabeehState, string>> = {
  en: {
    resting: "Nabeeh",
    listening: "Nabeeh is listening",
    thinking: "Nabeeh is thinking",
    asking: "Nabeeh has a question",
    pleased: "Nabeeh is pleased",
    flagging: "Nabeeh noticed something",
  },
  ar: {
    resting: "نبيه",
    listening: "نبيه يستمع",
    thinking: "نبيه يفكر",
    asking: "نبيه عنده سؤال",
    pleased: "نبيه مسرور",
    flagging: "نبيه لاحظ شيئًا",
  },
};

type NabeehFaceProps = {
  state?: NabeehState;
  /** Width and height in px: 28 beside a message, 40–48 in a header, 96+ in an empty state. */
  size?: number;
  /** The accessible name; left out, the face is decorative (text beside it says the same). */
  label?: string;
  /** Rise from the tile's bottom edge when it first shows. */
  appear?: boolean;
  /** No idle blinking: for faces beside older messages, so only the live one moves. */
  still?: boolean;
  className?: string;
};

/**
 * Nabeeh's face: the white dome on its blue tile, with eyes and brows that
 * move between six expressions. Styles and motion are in tailwind/nabeeh.js;
 * the face mirrors in right-to-left layouts by itself.
 */
const NabeehFace = ({ state = "resting", size = 64, label, appear = true, still = false, className = "" }: NabeehFaceProps) => {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [entering, setEntering] = useState(appear);
  // The entrance plays once; held on, it would replay after `pleased`.
  useEffect(() => {
    if (!appear) return;
    const t = window.setTimeout(() => setEntering(false), DURATION.slow + DURATION.instant);
    return () => window.clearTimeout(t);
  }, [appear]);

  const u = (name: string) => `url(#nbh-${name}-${id})`;
  return (
    <svg
      className={`nbh ${className}`}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      data-state={state}
      data-small={size <= 32 ? "" : undefined}
      data-appear={entering ? "" : undefined}
      data-still={still ? "" : undefined}
      data-nabeeh
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={`nbh-bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="nbh-stop-tile-a" />
          <stop offset="1" className="nbh-stop-tile-b" />
        </linearGradient>
        <linearGradient id={`nbh-body-${id}`} gradientUnits="userSpaceOnUse" x1="40" y1="60" x2="160" y2="210">
          <stop offset="0" className="nbh-stop-body-a" />
          <stop offset="1" className="nbh-stop-body-b" />
        </linearGradient>
        <radialGradient id={`nbh-iris-${id}`} cx=".4" cy=".35" r=".75">
          <stop offset="0" className="nbh-stop-iris-a" />
          <stop offset=".55" className="nbh-stop-iris-b" />
          <stop offset="1" className="nbh-stop-iris-c" />
        </radialGradient>
        <linearGradient id={`nbh-edge-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="nbh-stop-edge" stopOpacity=".45" />
          <stop offset=".35" className="nbh-stop-edge" stopOpacity=".05" />
          <stop offset="1" className="nbh-stop-edge" stopOpacity="0" />
        </linearGradient>
        <filter id={`nbh-soft-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id={`nbh-clip-${id}`}>
          <rect width="200" height="200" rx="46" />
        </clipPath>
        <clipPath id={`nbh-eyeL-${id}`}>
          <circle cx="80" cy="134" r="16" />
        </clipPath>
        <clipPath id={`nbh-eyeR-${id}`}>
          <circle cx="122" cy="134" r="16" />
        </clipPath>
      </defs>

      <g clipPath={u("clip")}>
        <rect width="200" height="200" fill={u("bg")} />
        <g className="nbh-body">
          <path d="M26 240 V142 A74 74 0 0 1 174 142 V240 Z" fill={u("body")} />
          <ellipse className="nbh-shine nbh-white" cx="64" cy="104" rx="18" ry="10" opacity=".6" filter={u("soft")} />
          <g className="nbh-face">
            <Eye side="l" cx={80} clip={u("eyeL")} iris={u("iris")} />
            <Eye side="r" cx={122} clip={u("eyeR")} iris={u("iris")} />
            <path className="nbh-brow nbh-brow--l nbh-ink" d="M72 110 q8 -5 16 0" fill="none" strokeWidth="3.5" strokeLinecap="round" />
            <path className="nbh-brow nbh-brow--r nbh-ink" d="M114 110 q8 -5 16 0" fill="none" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <rect x="1" y="1" width="198" height="198" rx="45" fill="none" stroke={u("edge")} strokeWidth="2" />
    </svg>
  );

};

/** One eye: the white, the iris that looks around, and the closed happy arc. */
function Eye({ side, cx, clip, iris }: { side: "l" | "r"; cx: number; clip: string; iris: string }) {
  return (
    <g className={`nbh-eye nbh-eye--${side}`}>
      <g className="nbh-lid">
        <circle className="nbh-white" cx={cx} cy="134" r="16" />
        <g clipPath={clip}>
          <g className="nbh-iris">
            <circle cx={cx + 2} cy="136" r="12" fill={iris} />
            <circle className="nbh-white" cx={cx - 2} cy="130" r="2.7" />
          </g>
        </g>
      </g>
      <path className="nbh-happy nbh-ink" d={`M${cx - 10} 139 q10 -14 20 0`} fill="none" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

export { NabeehFace, NABEEH_LABELS, NABEEH_STATES };
export type { NabeehFaceProps, NabeehState };
