/**
 * Nabeeh (نبيه), the Markyos AI character: the designer's kit (Nabeeh web kit,
 * 1 Dec 2026) as styles for `NabeehFace` (src/components/ui/avatar).
 *
 * Every length is in SVG user units (viewBox 0 0 200 200), so it scales with
 * the avatar. The colours are Nabeeh's own and the same in both themes ("one
 * version only: the blue tile works on dark, light and coloured
 * backgrounds"), so they are tokens of their own, not `--accent`, which
 * darkens in the light theme.
 *
 * Motion follows MARKYOS_UI §13 rather than the kit's raw values: state
 * changes take `--duration-slow` on the standard curve (the kit's 280ms), and
 * the entrance and the pleased lift, 560 and 640ms in the kit, take
 * `--duration-slow` too, under the 300ms ceiling. The idle loops (a blink every
 * few seconds; the irises drifting while thinking) stop with reduced motion,
 * when only the eyes and brows change, at once.
 */
export const nabeehTokens = {
  "--nabeeh-tile-from": "#0099ff",
  "--nabeeh-tile-to": "#0055ff",
  "--nabeeh-body-from": "#ffffff",
  "--nabeeh-body-to": "#d3ebff",
  "--nabeeh-iris-1": "#0099ff",
  "--nabeeh-iris-2": "#0055ff",
  "--nabeeh-iris-3": "#00226b",
  "--nabeeh-ink": "#0055ff",
  "--nabeeh-white": "#ffffff",
};

const moving = ".nbh-body, .nbh-face, .nbh-eye, .nbh-lid, .nbh-iris, .nbh-brow, .nbh-happy";
const s = (state) => `.nbh[data-state="${state}"]`;

export const nabeehStyles = [
  {
    ".nbh": { display: "block", flex: "none" },
    ".nbh *": { transformBox: "fill-box", transformOrigin: "center" },
    // Colours, set here so the markup holds no raw values.
    ".nbh-stop-tile-a": { stopColor: "var(--nabeeh-tile-from)" },
    ".nbh-stop-tile-b": { stopColor: "var(--nabeeh-tile-to)" },
    ".nbh-stop-body-a": { stopColor: "var(--nabeeh-body-from)" },
    ".nbh-stop-body-b": { stopColor: "var(--nabeeh-body-to)" },
    ".nbh-stop-iris-a": { stopColor: "var(--nabeeh-iris-1)" },
    ".nbh-stop-iris-b": { stopColor: "var(--nabeeh-iris-2)" },
    ".nbh-stop-iris-c": { stopColor: "var(--nabeeh-iris-3)" },
    ".nbh-stop-edge": { stopColor: "var(--nabeeh-white)" },
    ".nbh-white": { fill: "var(--nabeeh-white)" },
    ".nbh-ink": { stroke: "var(--nabeeh-ink)" },
    [moving]: {
      transition: "transform var(--duration-slow) var(--ease-standard), opacity var(--duration-fast) var(--ease-standard)",
    },
    ".nbh-happy": { opacity: "0", transform: "scaleY(.4)" },

    // Right to left: the face mirrors, so the glance and the raised brow
    // point the right way. The tile and the dome don't change.
    ".nbh:dir(rtl) .nbh-face": { transform: "scaleX(-1)" },

    // Entrance: Nabeeh rises from the bottom edge of its tile.
    ".nbh[data-appear] .nbh-body": { animation: "nbh-rise var(--duration-slow) var(--ease-out) backwards" },

    // Blink, in the calm states only, unless the face is held still.
    [`${s("resting")}:not([data-still]) .nbh-lid, ${s("listening")}:not([data-still]) .nbh-lid, ${s("asking")}:not([data-still]) .nbh-lid`]: {
      animation: "nbh-blink 5.2s ease-in-out 1.2s infinite",
    },

    // Listening: leans in, eyes a little wider, brows lifted.
    [`${s("listening")} .nbh-body`]: { transform: "translateY(-4px)" },
    [`${s("listening")} .nbh-eye`]: { transform: "scale(1.12)" },
    [`${s("listening")} .nbh-brow`]: { transform: "translateY(-7px)" },

    // Thinking: irises drift up and to the side, one brow lifts.
    [`${s("thinking")} .nbh-iris`]: {
      transform: "translate(3px, -5px)",
      animation: "nbh-drift 3.2s ease-in-out var(--duration-slow) infinite alternate",
    },
    [`${s("thinking")} .nbh-brow--l`]: { transform: "translateY(2px) rotate(6deg)" },
    [`${s("thinking")} .nbh-brow--r`]: { transform: "translateY(-4px) rotate(-10deg)" },

    // Asking: one brow raised.
    [`${s("asking")} .nbh-brow--l`]: { transform: "translateY(1px)" },
    [`${s("asking")} .nbh-brow--r`]: { transform: "translateY(-8px) rotate(-12deg)" },

    // Pleased: happy closed eyes, brows up, one small lift that settles.
    [`${s("pleased")} .nbh-lid`]: { transform: "scaleY(.15)", opacity: "0" },
    [`${s("pleased")} .nbh-happy`]: { transform: "none", opacity: "1" },
    [`${s("pleased")} .nbh-brow`]: { transform: "translateY(-5px)" },
    [`${s("pleased")} .nbh-body`]: { animation: "nbh-lift var(--duration-slow) var(--ease-standard) 1" },

    // Flagging: rises higher over the edge, glances aside, one brow raised.
    [`${s("flagging")} .nbh-body`]: { transform: "translateY(-10px)" },
    [`${s("flagging")} .nbh-iris`]: { transform: "translate(-7px, 1px)" },
    [`${s("flagging")} .nbh-brow--l`]: { transform: "translateY(3px) rotate(6deg)" },
    [`${s("flagging")} .nbh-brow--r`]: { transform: "translateY(-7px) rotate(-12deg)" },

    // 32px and under: thicker brows so they never disappear, no shine.
    ".nbh[data-small] .nbh-brow": { strokeWidth: "5.5" },
    ".nbh[data-small] .nbh-shine": { display: "none" },

    "@keyframes nbh-rise": { from: { transform: "translateY(72px)" }, to: { transform: "translateY(0)" } },
    "@keyframes nbh-blink": { "0%, 93%, 100%": { transform: "scaleY(1)" }, "96%": { transform: "scaleY(.1)" } },
    "@keyframes nbh-drift": { from: { transform: "translate(3px, -5px)" }, to: { transform: "translate(6px, -3px)" } },
    "@keyframes nbh-lift": { "0%": { transform: "translateY(0)" }, "40%": { transform: "translateY(-7px)" }, "100%": { transform: "translateY(0)" } },

    // Reduced motion: only the eyes and brows change, at once; the dome never moves.
    "@media (prefers-reduced-motion: reduce)": {
      ".nbh *": { animation: "none !important", transitionDuration: "1ms !important" },
      ".nbh .nbh-body": { transform: "none !important" },
    },
  },
];
